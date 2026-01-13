import { HttpStatusCode } from "axios";
import React, { useEffect, useState, useContext } from "react";
import LoadingSkelenton from "./loadingSkelenton";
import { Container, Title, ButtonGroup, PrintModal } from "./layout_component";
import DataTable from "../Component/Datatable";
import { KsiEnum } from "../Common/Config";
import {
  _onBtnSearchClick,
  _doSearch,
  _doExpXLS,
  _doPrint,
  _doGetRow_dblClick,
  _doGetMultiRow,
} from "./mylib";
import { COMMONREQUEST } from "../Common/Const";
import PropTypes from "prop-types";
import { QuModalContext } from "../Component/QuModal";
import { isEmpty, nvl, findLabelByUrlInArray } from "../Common/Function";
import { LoadingContext } from "../Views/Shared/Layout";
import { useSelector } from "react-redux";

/**
 * progNo = 程式名稱 呼叫api用
 * events 物件，裡面放所有會用到的監聽event
 * @param {{
 * progNo:string,
 * events:object,
 * columnDefs:Array,
 * setOpData:Function,
 * btnTypes:Array
 * searchHookForm: import("react-hook-form").UseFormReturn
 * setRowData:Function,
 * setSelection:Function,
 * hiddenDataTable:boolean,
 * }} props
 * @returns
 */
const QLayout = ({
  progNo,
  title,
  btnTypes,
  columnDefs,
  masterHookForm,
  events = {},
  setRowData = () => {},
  setSelection = () => {},
  setMasterClassOut = () => {},
  setOpData = () => {},
  children,
  hiddenDataTable = false,
  isSetCols = false,
  setIsSetCols = () => {},
}) => {
  //進入頁面loading
  const [loaded, setLoaded] = useState(false);
  // event loading 動畫
  const { showloading, setshowloading } = useContext(LoadingContext);

  const [masterClass, setMasterClass] = useState({
    isPaging: null,
    isNoDataFirstLoad: null,
    emptyRow: {},
    noCopyField: null,
    noEditField: new Array(),
    noEditButInsertField: [],
    notNullField: [],
    details: null,
    searchData: {},
    totalCount: null,
    masterData: [],
    opData: {},
  });

  const {
    show,
    setShow,
    sender,
    quModalCallbackedEvent,
    isMultiSelect,
    isAutoSearch,
    setQuModalInitedEvent,
    quModalingEventObject,
    quModalCallbackingEvent,
  } = useContext(QuModalContext) || {};
  // 列印 Modal show state
  const [exportModal, setExportModal] = useState(false);
  //#region datatable state
  //datatable loading
  const [loading, setLoading] = useState(false);
  const [tableSelection, setTableSelection] = useState(isMultiSelect ? [] : {});
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(50);
  const [totalRecords, setTotalRecords] = useState(0); //Server Paging用
  const [tableRow, setTableRow] = useState([]);
  const MenuState = useSelector((state) => state.menu);
  const [sortTitle, setSortTitle] = useState("");
  //#endregion

  //#region  DataTable Setting
  /**
   * 換頁或是pagesizeChange，非按查詢按鈕，只會觸發 searched  searched_error
   * @param {number} _page change時的page
   * @param {number} _pageSize change時的 pagesize
   */
  const handleDataTableChange = async (_page, _pageSize) => {
    let searchData = masterHookForm.getValues("searchData");
    let l_delta = masterClass.searchData;
    Object.assign(l_delta, searchData);
    l_delta.currentPage = _page + 1;
    l_delta.pageSize = _pageSize;

    const onSearchCompleted = (data) => {
      if (masterClass.isPaging) {
        setPage(_page);
        setPageSize(_pageSize);
      }
      setDataTable(data.masterData, data.totalCount);
    };

    _doSearch(
      l_delta,
      COMMONREQUEST(progNo, nvl(show, false)),
      onSearchCompleted,
      events.searched,
      events.searched_error,
      setLoading
    );
  };

  /**
   * (DataTable) Page change
   * @param {number} _page
   */
  const handlePageChange = (_page) => {
    handleDataTableChange(_page, pageSize);
  };
  /**
   * (DataTable) pagesize change
   * @param {number} _pageSize
   */
  const handlePageSizeChange = (_pageSize) => {
    handleDataTableChange(0, _pageSize);
  };

  /**
   * 統一的set DataTable 和 選中第一項資料
   * @param {Array} masterData
   * @param {int} totalCount
   */
  const setDataTable = (masterData, totalCount) => {
    handleSetDataRow(masterData);
    setTotalRecords(totalCount);
  };

  /**
   * 點選事件
   * @param {object} data
   */
  const handleSetSelection = (data) => {
    setTableSelection(data);
    //外部
    setSelection(JSON.parse(JSON.stringify(data)));
  };

  /**
   * 統一的set 設定datatable資料
   * @param {object} data
   */
  const handleSetDataRow = (data) => {
    setTableRow(data);
    //外部
    setRowData(JSON.parse(JSON.stringify(data)));
  };

  /**
   * 雙擊事件
   * @param {object} data - 被雙擊的行數據
   */
  const onDoubleClickRow = (data) => {
    if (events.onDoubleClickRow) {
      events.onDoubleClickRow(data);
    }
  };
  // const onDoubleClickRow = (data) => {
  //   if (!isEmpty(sender)) {
  //     _doGetRow_dblClick(
  //       data,
  //       () => {
  //         setShow(false);
  //       },
  //       sender.toUpperCase(),
  //       quModalCallbackedEvent,
  //       events.quModalCallbacking
  //     );
  //   }
  // };

  //#endregion

  /**
   * 所有按鈕事件 會引用mylib.js 方法 ，組好各方法所需資料傳入
   * 傳入ButtonGroup做事件綁定
   */
  const btnEvents = {
    //Q Layout 沒有modal
    doShowSearchModal: () => {
      const onSave = (formData) => {
        let l_delta = JSON.parse(JSON.stringify(masterClass.searchData));
        Object.assign(l_delta, formData.searchData);
        l_delta.currentPage = 1;
        l_delta.pageSize = pageSize;

        const onSearchCompleted = (data) => {
          if (masterClass.isPaging) {
            setPage(0);
          }
          setDataTable(data.masterData, data.totalCount);
        };
        _onBtnSearchClick(
          l_delta,
          COMMONREQUEST(progNo, nvl(show, false)),
          onSearchCompleted,
          events.searching,
          events.searched,
          events.searched_error,
          setLoading
        );
      };

      masterHookForm.handleSubmit(onSave)();
    },
    doShowPrintOption: () => {
      events.togglePrintModal(true);
    },

    //匯出Excel
    doExpXls: () => {
      let searchData = masterHookForm.getValues("searchData");
      _doExpXLS(
        searchData,
        COMMONREQUEST(progNo, nvl(show, false)),
        "XLS",
        events.expXLSing,
        events.expXlsedEvent,
        events.expXLSingError,
        setshowloading
      );
    },
    //匯出Ods
    doExportODS: () => {
      let searchData = masterHookForm.getValues("searchData");
      _doExpXLS(
        searchData,
        COMMONREQUEST(progNo, nvl(show, false)),
        "ODS",
        events.expXLSing,
        events.expXlsedEvent,
        events.expXLSingError,
        setshowloading
      );
    },
    //預覽;另存Pdf
    doPrint: (printType) => {
      let searchData = masterHookForm.getValues("searchData");
      _doPrint(
        searchData,
        COMMONREQUEST(progNo, nvl(show, false)),
        printType,
        events.printing,
        events.printingError,
        events.printed,
        setshowloading
      );
    },
    doCloseQuModal: () => {
      setShow(false);
    },
    doGetMultiRow: () => {
      if (events.updateModalSelection) {
        const modalSelectionArgs = {};
        events.updateModalSelection(modalSelectionArgs);
        _doGetMultiRow(
          modalSelectionArgs.selection,
          () => {
            setShow(false);
          },
          sender.toUpperCase(),
          quModalCallbackedEvent,
          quModalCallbackingEvent
        );
        return;
      }

      _doGetMultiRow(
        tableSelection,
        () => {
          setShow(false);
        },
        sender.toUpperCase(),
        quModalCallbackedEvent,
        quModalCallbackingEvent
      );
    },
  };

  /**
   * 渲染master
   * @returns React element
   */
  const renderPanelMaster = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === QLayout.panelMaster.name
    );
  };

  /**
   * 渲染自定義按鈕區塊
   * @returns React element
   */
  const renderRightNavBtn = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === QLayout.rightNavBtn.name
    );
  };
  const renderLeftNavBtn = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === QLayout.leftNavBtn.name
    );
  };

  /**
   * 取得init data後set
   * @param {masterClass} data api init 的 masterData
   */
  const layoutInit = (data) => {
    //取得選單的title
    if (MenuState.menu.length > 0){
      var menuTitle = findLabelByUrlInArray(MenuState.menu, progNo);
      setSortTitle(isEmpty(menuTitle) ? title : menuTitle + "(" + progNo + ")");
    }

    setMasterClass(data);
    setMasterClassOut(data);
    //預設有無資料

    let res = {
      data: data.isPaging
        ? data.masterData.slice(0, pageSize)
        : data.masterData,
      totalCount: data.totalCount,
    };

    if (!data.isNoDataFirstLoad) {
      setDataTable(res.data, res.totalCount);
    } else {
      setDataTable([], 0);
    }

    masterHookForm.reset({
      searchData: data.searchData,
    });
    setOpData(data.opData);
    setLoaded(true);
    //初始化事件
    if (events.inited) {
      events.inited(data);
    }
  };

  /**
   * 供外部使用查詢方法
   */
  events.doSearch = () => {
    let l_delta = JSON.parse(JSON.stringify(masterClass.searchData));
    Object.assign(l_delta, masterHookForm.getValues("searchData"));
    l_delta.currentPage = 1;
    l_delta.pageSize = pageSize;

    const onSearchCompleted = (data) => {
      if (masterClass.isPaging) {
        setPage(0);
      }
      setDataTable(data.masterData, data.totalCount);
    };
    _onBtnSearchClick(
      l_delta,
      COMMONREQUEST(progNo, nvl(show, false)),
      onSearchCompleted,
      () => {},
      events.searched,
      events.searched_error,
      setLoading
    );
  };

  const propsPrintModal = {
    show: exportModal,
    setShow: setExportModal,
  };

  events.togglePrintModal = function (show) {
    setExportModal(show);
  };

  // events.onDoubleClickRow = onDoubleClickRow;

  //頁面初始化
  useEffect(() => {
    const fetchInitData = async () => {
      let response = await COMMONREQUEST(progNo, nvl(show, false)).get("/init");
      if (response.status === HttpStatusCode.Ok) {
        layoutInit(response.data);
      }

      if (!isEmpty(sender)) {
        let l_arg = {
          oldRow: {},
          sender: sender.toUpperCase(),
          ...(quModalingEventObject || {}),
        };

        if (events.quModalInited) {
          events.quModalInited(l_arg);
        }

        if (isMultiSelect) {
          setTableSelection([]);
        } else {
          setTableSelection(null);
        }
        if (isAutoSearch) {
          btnEvents.doShowSearchModal();
        }
      }
    };

    fetchInitData();
  }, []);

  return (
    <>
      {loaded ? (
        <>
          <Container>
            <Title>{sortTitle}</Title>
            <ButtonGroup
              status={KsiEnum.status.browse}
              btnTypes={btnTypes}
              btnEvents={btnEvents}
              layoutType={"Q"}
              rightNavBtn={renderRightNavBtn()}
              leftNavBtn={renderLeftNavBtn()}
              isQuModal={!isEmpty(sender)}
              isMultiSelect={isMultiSelect}
            ></ButtonGroup>

            <div className={`form-horizontal panelMaster pt-5 pb-5 w-full `}>
              {renderPanelMaster()}
            </div>

            {!hiddenDataTable && (
              <div className={`w-full overflow-x-hidden panelGridMaster`}>
                <DataTable
                  scrollTop
                  scrollable
                  scrollHeight={"600px"}
                  isSetCols={isSetCols}
                  setIsSetCols={setIsSetCols}
                  selectable
                  columns={columnDefs}
                  value={tableRow}
                  totalRecord={totalRecords}
                  selection={tableSelection}
                  loading={loading}
                  onSelectionChange={handleSetSelection}
                  onDoubleClickRow={onDoubleClickRow}
                  doubleClickRowMode="event"
                  selectionMode={
                    !isEmpty(sender) && isMultiSelect ? "checkbox" : ""
                  }
                  {...(masterClass.isPaging
                    ? {
                        paginator: true,
                        lazy: true,
                        page: page,
                        pageSize: pageSize,
                        onPageChange: handlePageChange,
                        onPageSizeChange: handlePageSizeChange,
                        rowsPerPageOptions: [20, 50, 100],
                      }
                    : {})}
                  resizableColumns
                />
              </div>
            )}
            <PrintModal
              propsModal={propsPrintModal}
              childrenParent={children}
              btnTypes={btnTypes}
              btnEvents={btnEvents}
            />
          </Container>
        </>
      ) : (
        <LoadingSkelenton />
      )}
    </>
  );
};

const panelMaster = ({ children }) => {
  return (
    <div className="form-horizontal panelMaster pt-5 w-full">{children}</div>
  );
};

const rightNavBtn = ({ children }) => {
  return <>{children}</>;
};
const leftNavBtn = ({ children }) => {
  return <>{children}</>;
};

QLayout.panelMaster = panelMaster;

QLayout.rightNavBtn = rightNavBtn;
QLayout.leftNavBtn = leftNavBtn;

QLayout.propTypes = {
  title: PropTypes.string.isRequired,
  progNo: PropTypes.string.isRequired,
  btnTypes: PropTypes.arrayOf(PropTypes.number).isRequired,
  columnDefs: PropTypes.array.isRequired,
  masterHookForm: PropTypes.object.isRequired,
  events: PropTypes.objectOf(PropTypes.func),
  setOpData: PropTypes.func,
  setRowData: PropTypes.func,
  setSelection: PropTypes.func,
  children: PropTypes.node.isRequired,
  setMasterClassOut: PropTypes.func,
  hiddenDataTable: PropTypes.bool,
};
export default QLayout;
