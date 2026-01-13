import { HttpStatusCode } from "axios";
import React, { useEffect, useRef, useState, useContext } from "react";
import LoadingSkelenton from "./loadingSkelenton";
import { Container, Title, ButtonGroup, PrintModal } from "./layout_component";
import DataTable from "../Component/Datatable";
import { KsiEnum } from "../Common/Config";
import { newDeltaMD } from "../assets/js/common";
import {
  _doSave,
  _doDelete,
  _onBtnSearchClick,
  _doSearch,
  _doExpXLS,
  _doPrint,
  _doCopy,
  _doImpMasterXLS,
  _doUpload,
} from "./mylib";
import { COMMONREQUEST } from "../Common/Const";
import Modal from "../Component/Modal";
import swal from "../Common/SweetAlert";
import PropTypes from "prop-types";
import { isObjectEmpty, isEmpty, nvl, findLabelByUrlInArray } from "../Common/Function";
import { useDispatch, useSelector } from "react-redux";
import { loadDetails } from "../CustomHook/Redux/slice/MDLayout";
import { LoadingContext } from "../Views/Shared/Layout";
import { QuModalContext } from "../Component/QuModal";

/**
 * progNo = 程式名稱 呼叫api用
 * events 物件，裡面放所有會用到的監聽event
 * @param {{
 * progNo:string,
 * events:object,
 * columnDefs:Array,
 * setOpData:Function,
 * btnTypes:Array
 * masterHookForm: import("react-hook-form").UseFormReturn,
 * searchHookForm: import("react-hook-form").UseFormReturn
 * setStatus:Function,
 * setRowData:Function,
 * setSelection:Function,
 * }} props
 * @returns
 */
const MLayout = ({
  progNo,
  title,
  btnTypes,
  columnDefs,
  masterHookForm,
  searchHookForm,
  events = {},
  setStatus = () => {},
  setRowData = () => {},
  setSelection = () => {},
  setOpData = () => {},
  setMasterClassOut = () => {},
  children,
  dataTableScrollHeight = "200px",
  //取得最新狀態(廣播事件)
  setStatusRef = () => {},
  //控制儲存按鈕Dirty小紅點
  isDirtyManual = false,
  setIsDirtyManual = () => {},
  isSetCols = false,
  setIsSetCols = () => {},
}) => {
  //進入頁面loading
  const [loaded, setLoaded] = useState(false);
  // event loading 動畫
  const { showloading, setshowloading } = useContext(LoadingContext);
  // KsiEnum.status 控制按鈕顯示禁用 版面切換 ，要使用setKsiEnumStatus 方法來set
  const [ksiStatus, setKsiStatus] = useState();
  //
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
  } = useContext(QuModalContext) || {};

  //查詢Modal show state
  const [searchModal, setSearchModal] = useState(false);
  // 列印 Modal show state
  const [exportModal, setExportModal] = useState(false);
  //儲存目前editRowData
  const editRowDataRef = useRef(null);
  //init flag
  const initRef = useRef(null);

  //#region Redux State處理
  const dispatch = useDispatch();
  //#endregion

  //#region datatable state
  //datatable loading
  const [loading, setLoading] = useState(false);
  const [tableSelection, setTableSelection] = useState(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(50);
  const [totalRecords, setTotalRecords] = useState(0); //Server Paging用
  const [tableRow, setTableRow] = useState([]);
  const MenuState = useSelector((state) => state.menu); //選單資料
  const [sortTitle, setSortTitle] = useState(""); //排序後的tile
  //#endregion

  //#region  DataTable Setting
  /**
   * 換頁或是pagesizeChange，非按查詢按鈕，只會觸發 searched  searched_error
   * @param {number} _page change時的page
   * @param {number} _pageSize change時的 pagesize
   */
  const handleDataTableChange = async (_page, _pageSize) => {
    let searchData = searchHookForm.getValues("searchData");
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
    checkisDirty(() => {
      handleDataTableChange(_page, pageSize);
    });
  };
  /**
   * (DataTable) pagesize change
   * @param {number} _pageSize
   */
  const handlePageSizeChange = (_pageSize) => {
    checkisDirty(() => {
      handleDataTableChange(0, _pageSize);
    });
  };

  /**
   * 統一的set DataTable 和 選中第一項資料
   * @param {Array} masterData
   * @param {int} totalCount
   * @param {boolean} isSetDefaultSelect 是否要選中第一筆資料
   */
  const setDataTable = (masterData, totalCount, isSetDefaultSelect = true) => {
    handleSetDataRow(masterData);
    setTotalRecords(totalCount);

    if (masterData.length === 0) {
      handleSetKsiEnumStatus(KsiEnum.status.browse);
    }

    if (isSetDefaultSelect) {
      setDefaultSelection(masterData, false);
    }
  };

  /**
   * 第一位預設選中 & editRow 放入資料
   * @param {*} data datatable資料
   */
  const setDefaultSelection = (data, isNeedvalidate = true) => {
    if (Array.isArray(data) && data.length > 0) {
      handleSetSelection(data[0]);
    } else {
      handleSetSelection({}, isNeedvalidate);
    }
  };

  /**
   * 設定selection and edit panel
   * @param {object} data
   */
  const handleSetSelection = (data, isNeedvalidate = false) => {
    setTableSelection(data);
    //外部
    setSelection(JSON.parse(JSON.stringify(data)));

    if (isObjectEmpty(data)) {
      clearEditPanel(isNeedvalidate);
    } else {
      setEditPanel(data);
      handleSetKsiEnumStatus(KsiEnum.status.edit);
    }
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

  //#endregion

  /**
   * 統一set status方法
   * @param {*} status KsiEnum.status
   */
  const handleSetKsiEnumStatus = (status) => {
    setKsiStatus(status);
    //外部
    setStatus(status);
    setStatusRef(status);
  };

  /**
   * EditPanel 設資料方法
   * @param {object} data  editRow Data
   */
  const setEditPanel = (data, isTriggerEdited = true) => {
    if (isObjectEmpty(data)) {
      clearEditPanel();
      return;
    }
    onScrolled(data);
    if (isTriggerEdited) {
      onEdited(JSON.parse(JSON.stringify(data)), data);
    }
    masterHookForm.reset({
      editRow: data,
    });
    setIsDirtyManual(false);
    editRowDataRef.current = data;

    setTimeout(() => {
      masterHookForm.handleSubmit(() => {})();
    }, 0);
  };

  /**
   * 清除EditPanel方法
   */
  const clearEditPanel = (isNeedvalidate = false) => {
    let emptyRow = JSON.parse(JSON.stringify(masterClass.emptyRow));
    Object.keys(emptyRow).forEach((i) => (emptyRow[i] = null));

    masterHookForm.reset({
      editRow: emptyRow,
    });
    setIsDirtyManual(false);
    editRowDataRef.current = {};

    if (isNeedvalidate) {
      setTimeout(() => {
        masterHookForm.handleSubmit(() => {})();
      }, 0);
    }
  };

  /**
   * 檢查是否更動過(isDirty) 提示訊息
   * @param {Function} callbackFun
   */
  const checkisDirty = (callbackFun) => {
    if (masterHookForm.formState.isDirty || isDirtyManual) {
      swal
        .fire({
          icon: "info",
          title: "〔資料已修改〕尚未儲存！仍要繼續嗎？",
          showCancelButton: true,
        })
        .then((result) => {
          if (result.value) {
            if (callbackFun) {
              callbackFun();
            }
          } else {
            return;
          }
        });
    } else {
      callbackFun();
    }
  };

  /**
   * 所有按鈕事件 會引用mylib.js 方法 ，組好各方法所需資料傳入
   * 傳入ButtonGroup做事件綁定
   */
  const btnEvents = {
    //新增 加入空白資料
    doInsert: () => {
      checkisDirty(() => {
        let l_arg = new Object();
        l_arg.message = "";
        l_arg.cancel = false;

        if (events.Inserting) {
          events.Inserting(l_arg);
        }
        if (l_arg.cancel) {
          if (l_arg.message != "") {
            swal.fire(l_arg.message, "", "warning");
          }
          return;
        }

        handleSetSelection({}, true);
        handleSetKsiEnumStatus(KsiEnum.status.insert);

        onScrolled(masterClass.emptyRow);

        if (events.inserted) {
          setTimeout(() => {
            let l_arg2 = new Object();
            l_arg2.oldRow = null;
            l_arg2.newRow = masterHookForm.getValues("editRow");
            events.inserted(l_arg2);
            //針對整個editRow做reset，data是整個editRow欄位物件
            masterHookForm.reset({
              editRow: masterHookForm.getValues("editRow"),
            });
          }, 0);

          setTimeout(() => {
            masterHookForm.handleSubmit(() => {})();
          }, 0);
        }
      });
    },
    //刪除
    doDelete: () => {
      if (!Array.isArray(tableRow) || tableRow.length === 0) {
        swal.fire("目前無資料可刪除", "", "info");
        return;
      }

      let l_delta = newDeltaMD();

      l_delta.masterRow.oldRow = tableSelection;
      if (!l_delta.masterRow.oldRow) {
        return;
      }

      //成功刪除後function
      const ondeleted = () => {
        //後面設定selection用
        let index = tableRow.findIndex((x) => x == l_delta.masterRow.oldRow);
        let newTableRow = tableRow.filter((x) => x != l_delta.masterRow.oldRow);
        setDataTable(newTableRow, totalRecords - 1, false);

        //設定selection到哪一筆資料
        if (newTableRow.length > 0) {
          let nextData = index === 0 ? newTableRow[0] : newTableRow[index - 1];
          handleSetSelection(nextData);
        } else {
          handleSetKsiEnumStatus(KsiEnum.status.browse);
          handleSetSelection({}, false);
        }
      };

      _doDelete(
        l_delta,
        COMMONREQUEST(progNo, nvl(show, false)),
        ondeleted,
        events.deleting,
        events.deleted,
        [],
        [],
        [],
        setshowloading
      );
    },
    doSave: () => {
      //存檔
      let l_delta = newDeltaMD();
      l_delta.prog_No = progNo;
      l_delta.searchData = masterClass.searchData;

      const onSave = (formData) => {
        l_delta.masterRow.oldRow = editRowDataRef.current;

        let emptyRow = JSON.parse(JSON.stringify(masterClass.emptyRow));
        Object.assign(emptyRow, formData.editRow);
        l_delta.masterRow.newRow = emptyRow;

        const onSaveComplete = (d) => {
          if (ksiStatus === KsiEnum.status.insert) {
            let newtableRow = [d.curRow, ...tableRow];
            setDataTable(newtableRow, totalRecords + 1);
            handleSetSelection(d.curRow);
          } else if (ksiStatus === KsiEnum.status.edit) {
            let index = tableRow.findIndex(
              (x) => x == l_delta.masterRow.oldRow
            );
            let newTableRow = tableRow.map((_v, _i) => {
              if (_i === index) {
                return d.curRow;
              } else {
                return _v;
              }
            });
            handleSetDataRow(newTableRow);
            handleSetSelection(d.curRow);
          }
        };

        _doSave(
          ksiStatus,
          l_delta,
          COMMONREQUEST(progNo, nvl(show, false)),
          onSaveComplete,
          events.posting,
          events.posted,
          events.posted_error,
          [],
          [],
          [],
          setshowloading
        );
      };

      if (isObjectEmpty(masterHookForm.formState.errors)) {
        masterHookForm.handleSubmit(onSave)();
      } else {
        let firstErrorMsg = Object.values(
          masterHookForm.formState.errors.editRow
        )[0]?.message;
        if (firstErrorMsg) swal.fire(firstErrorMsg, "", "error");
      }
    },
    doCopy: () => {
      checkisDirty(() => {
        let editRowNow = masterHookForm.getValues("editRow");
        const onCopyed = () => {
          let noCopyField = Array.isArray(masterClass.noCopyField)
            ? masterClass.noCopyField
            : new Array();
          noCopyField = noCopyField.concat(
            "ROWSEQ_O",
            "ROWSEQ",
            "UPD_NO",
            "UPD_DATE",
            "CRT_NO",
            "CRT_DATE"
          );

          noCopyField.forEach((x) => {
            editRowNow[x] = null;
          });
          setEditPanel(editRowNow, false);
          handleSetKsiEnumStatus(KsiEnum.status.insert);
        };

        _doCopy(editRowNow, onCopyed, events.copying, events.copyed);
      });
    },
    doShowSearchModal: () => {
      //查詢 打開查詢modal
      checkisDirty(() => {
        setSearchModal(true);
        setTimeout(() => {
          searchHookForm.handleSubmit(() => {})();
        }, 0);
      });
    },
    doShowPrintOption: () => {
      checkisDirty(() => {
        events.togglePrintModal(true);
      });
    },

    //匯出Excel
    doExpXls: () => {
      let searchData = searchHookForm.getValues("searchData");
      _doExpXLS(
        searchData,
        nvl(show, false),
        "XLS",
        events.expXLSing,
        events.expXlsedEvent,
        events.expXLSingError,
        setshowloading
      );
    },
    //匯出Ods
    doExportODS: () => {
      let searchData = searchHookForm.getValues("searchData");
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
      let searchData = searchHookForm.getValues("searchData");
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
  };

  /**
   * 渲染master
   * @returns React element
   */
  const renderPanelGridMaster = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === MLayout.panelGridMaster.name
    );
  };

  /**
   * 渲染master
   * @returns React element
   */
  const renderPanelGridMasterBelow = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === MLayout.panelGridMasterBelow.name
    );
  };

  /**
   * 渲染master
   * @returns React element
   */
  const renderPanelMaster = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === MLayout.panelMaster.name
    );
  };

  /**
   * 渲染查詢Modal
   * @returns React element
   */
  const renderSearch = () => {
    const onBtnSearchClick = () => {
      const onSave = (formData) => {
        let l_delta = JSON.parse(JSON.stringify(masterClass.searchData));
        Object.assign(l_delta, formData.searchData);
        l_delta.currentPage = 1;
        l_delta.pageSize = pageSize;

        const onSearchCompleted = (data) => {
          setSearchModal(false);
          if (masterClass.isPaging) {
            setPage(0);
          }
          setDataTable(data.masterData, data.totalCount);

          //清除isDirty
          if (masterHookForm.formState.isDirty) {
            masterHookForm.reset();
          }
          if (isDirtyManual) {
            setIsDirtyManual(false);
          }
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
      if (isObjectEmpty(searchHookForm.formState.errors)) {
        searchHookForm.handleSubmit(onSave)();
      } else {
        let firstErrorMsg = Object.values(
          searchHookForm.formState.errors.searchData
        )[0]?.message;
        if (firstErrorMsg) swal.fire(firstErrorMsg, "", "error");
      }
    };

    return (
      <Modal
        title={"請輸入查詢條件"}
        className={"mt-[8%]"}
        show={searchModal}
        setShow={setSearchModal}
        submit={onBtnSearchClick}
        sameLayer={true}
        cancel={() => {
          return true;
        }}
      >
        {React.Children.toArray(children).find(
          (child) => child.type.name === MLayout.panelSearch.name
        )}
      </Modal>
    );
  };

  /**
   * 渲染自定義按鈕區塊
   * @returns React element
   */
  const renderRightNavBtn = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === MLayout.rightNavBtn.name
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

    searchHookForm.reset({
      searchData: data.searchData,
    });
    setOpData(data.opData);
    initRef.current = true;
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
    Object.assign(l_delta, searchHookForm.getValues("searchData"));
    l_delta.currentPage = 1;
    l_delta.pageSize = pageSize;

    const onSearchCompleted = (data) => {
      setSearchModal(false);
      if (masterClass.isPaging) {
        setPage(0);
      }
      setDataTable(data.masterData, data.totalCount);
      handleSetKsiEnumStatus(KsiEnum.status.browse);

      //清除isDirty
      if (masterHookForm.formState.isDirty) {
        masterHookForm.reset();
      }
      if (isDirtyManual) {
        setIsDirtyManual(false);
      }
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
  /**
   * 供外部使用的檔案上傳方法
   */
  events.doUpload = () => {
    _doUpload(events.uploadingEvent, events.uploadedEvent, setshowloading);
  };

  /**
   * 供外部使用的檔案上傳方法
   */
  events.doImpMasterXLS = () => {
    var searchData = searchHookForm.getValues("searchData");
    _doImpMasterXLS(
      COMMONREQUEST(progNo),
      searchData,
      events.impMasterXLSedEvent,
      events.impMasterXLS_errorEvent,
      setshowloading
    );
  };

  /**
   * Scrolled 事件
   * @param {*} d
   */
  const onScrolled = (d) => {
    if (events.scrolled) {
      let l_arg = new Object();
      l_arg.oldRow = d;
      l_arg.newRow = null;
      events.scrolled(d);
    }
  };

  /**
   * edited事件
   * @param {*} oldRow
   * @param {*} newRow
   */
  const onEdited = (oldRow, newRow) => {
    if (events.edited) {
      let l_arg = new Object();
      l_arg.oldRow = oldRow;
      l_arg.newRow = newRow;
      events.edited(l_arg);
    }
  };

  const propsPrintModal = {
    show: exportModal,
    setShow: setExportModal,
  };

  events.togglePrintModal = function (show) {
    setExportModal(show);
  };

  //頁面初始化
  useEffect(() => {
    //dispatch(loadDetails([]));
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
              layoutType={"MS"}
              status={ksiStatus}
              btnTypes={btnTypes}
              btnEvents={btnEvents}
              isDirty={masterHookForm.formState.isDirty}
              rightNavBtn={renderRightNavBtn()}
              isDirtyManual={isDirtyManual}
            ></ButtonGroup>

            <div className={`w-full overflow-x-hidden panelGridMaster`}>
              {renderPanelGridMaster()}
              <DataTable
                scrollTop
                scrollable
                scrollHeight={dataTableScrollHeight}
                selectable
                isSetCols={isSetCols}
                setIsSetCols={setIsSetCols}
                columns={columnDefs}
                value={tableRow}
                totalRecord={totalRecords}
                selection={tableSelection}
                loading={loading}
                onSelectionChange={(d) => {
                  if (isObjectEmpty(d)) {
                    //onPageChange & onPageSizeChange 會觸發 onSelectionChange 清空
                    return;
                  }
                  checkisDirty(() => {
                    handleSetSelection(d);
                  });
                }}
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
              />
              {renderPanelGridMasterBelow()}
              <div className={`form-horizontal panelMaster pt-1 w-full`}>
                {renderPanelMaster()}
              </div>
            </div>

            {renderSearch()}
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
const panelGridMaster = ({ children }) => {
  return (
    <div className="form-horizontal panelMaster pt-5 w-full">{children}</div>
  );
};

const panelGridMasterBelow = ({ children }) => {
  return <div className="form-horizontal panelMaster w-full">{children}</div>;
};

const panelMaster = ({ children }) => {
  return (
    <div className="form-horizontal panelMaster pt-5 w-full">{children}</div>
  );
};

const panelSearch = ({ children }) => {
  return <>{children}</>;
};
const rightNavBtn = ({ children }) => {
  return <>{children}</>;
};

MLayout.panelGridMasterBelow = panelGridMasterBelow;
MLayout.panelGridMaster = panelGridMaster;
MLayout.panelMaster = panelMaster;
MLayout.panelSearch = panelSearch;
MLayout.rightNavBtn = rightNavBtn;

MLayout.propTypes = {
  title: PropTypes.string.isRequired,
  progNo: PropTypes.string.isRequired,
  btnTypes: PropTypes.arrayOf(PropTypes.number).isRequired,
  columnDefs: PropTypes.array.isRequired,
  masterHookForm: PropTypes.object.isRequired,
  searchHookForm: PropTypes.object.isRequired,
  events: PropTypes.objectOf(PropTypes.func),
  setOpData: PropTypes.func,
  setStatus: PropTypes.func,
  setRowData: PropTypes.func,
  setSelection: PropTypes.func,
  children: PropTypes.node.isRequired,
  dataTableScrollHeight: PropTypes.string,
  setMasterClassOut: PropTypes.func,
  setStatusRef: PropTypes.func,
  isDirtyManual: PropTypes.bool,
  setIsDirtyManual: PropTypes.func,
};

export default MLayout;
