import React from "react";
import { HttpStatusCode } from "axios";
import { useEffect, useRef, useState, useContext } from "react";
import LoadingSkelenton from "./loadingSkelenton";
import { Container, Title, ButtonGroup, PrintModal } from "./layout_component";
import DataTable from "../Component/Datatable";
import { KsiEnum } from "../Common/Config";
import { newDeltaMD, newDeltaRow, getRowByField } from "../assets/js/common";
import {
  _doSave,
  _doDelete,
  _onBtnSearchClick,
  _doSearch,
  _doExpXLS,
  _doPrint,
  _doCopy,
  _doUpload,
  _doBatchSave,
  _doImpMasterXLS,
  _doGetRow_dblClick,
} from "./mylib";
import { COMMONREQUEST } from "../Common/Const";
import Modal from "../Component/Modal";
import swal from "../Common/SweetAlert";
import PropTypes from "prop-types";
import {
  isObjectEmpty,
  isEmpty,
  nvl,
  findLabelByUrlInArray,
} from "../Common/Function";
import { useDispatch, useSelector } from "react-redux";
import { QuModalContext } from "../Component/QuModal";
import { loadDetails } from "../CustomHook/Redux/slice/MDLayout";
import { LoadingContext } from "../Views/Shared/Layout";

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
 * rowClassName: Function
 * masterBatchHookForm: import("react-hook-form").UseFormReturn,
 * }} props
 * @returns
 */
const MLayout = ({
  progNo,
  title,
  btnTypes,
  columnDefs,
  masterHookForm,
  masterBatchHookForm,
  searchHookForm,
  events = {},
  setStatus = () => {},
  setRowData = () => {},
  setSelection = () => {},
  setOpData = () => {},
  children,
  btnDisableGroup,
  setMasterClassOut = () => {},
  rowClassName = () => {
    return "";
  }, // 設定 DataTable.rowClassName
  dataTableScrollHeight = "400px",
  //取得最新狀態(廣播事件)
  setStatusRef = () => {},
  //控制儲存按鈕Dirty小紅點
  isDirtyManual = false,
  setIsDirtyManual = () => {},
  isSetCols = false,
  setIsSetCols = () => {},
  isPagingEnabled = true, // 新增此属性用于控制分页器的显示
  flag,
  disableDoubleClick = false, // 新增屬性
  count,
}) => {
  // 是否開啟批次存檔功能：啟用的功能按鈕需要包含「批次存檔」
  const enableBatchSave = btnTypes.includes(25);
  //進入頁面loading
  const [loaded, setLoaded] = useState(false);
  // event loading 動畫
  const { showloading, setshowloading } = useContext(LoadingContext);
  // KsiEnum.status 控制按鈕顯示禁用 版面切換 ，要使用setKsiEnumStatus 方法來set
  const [ksiStatus, setKsiStatus] = useState(KsiEnum.status.browse);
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
  // 儲存目前批次資料
  const editRowsDataRef = useRef([]);

  //#region Redux State處理
  const dispatch = useDispatch();
  //#endregion

  //#region datatable state
  //datatable loading
  const [loading, setLoading] = useState(false);
  const [tableSelection, setTableSelection] = useState(isMultiSelect ? [] : {});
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
   * @param {boolean} isSetDefaultSelect 是否要選中第一筆資料
   */
  const setDataTable = (masterData, totalCount, isSetDefaultSelect = true) => {
    handleSetDataRow(masterData);
    setTotalRecords(totalCount);
    if (isSetDefaultSelect) {
      setDefaultSelection(masterData);
    }
  };

  /**
   * 第一位預設選中
   * @param {*} data datatable資料
   */
  const setDefaultSelection = (data) => {
    if (Array.isArray(data) && data.length > 0) {
      handleSetSelection(data[0]);
    } else {
      handleSetSelection({});
    }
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

  const onEdit = (data, sender) => {
    checkisDirty(() => {
      if (events.editing) {
        let l_arg = new Object();
        l_arg.message = ""; // 取消訊息
        l_arg.cancel = false; // 是否取消
        l_arg.newRow = data; // 雙擊的列資料
        l_arg.sender = sender; // 觸發來源
        // 編輯前事件
        events.editing(l_arg);
        if (l_arg.cancel) {
          if (l_arg.message != "") {
            swal.fire(l_arg.message, "", "warning");
          }
          return;
        }
      }
      setEditPanel(data);
      handleSetKsiEnumStatus(KsiEnum.status.edit);
    });
  };

  //預設的雙擊函數
  /**
   * 雙點事件 => 進入編輯模式
   * @param {object} data
   */
  const onDoubleClickRow = (data) => {
    if (disableDoubleClick) {
      return;
    }
    onEdit(data, "DoubleClick");
  };

  /**
   * 統一的set 設定datatable資料
   * @param {object} data
   */
  const handleSetDataRow = (data) => {
    setTableRow(data);
    if (enableBatchSave) {
      masterBatchHookForm.reset({
        editRows: data,
      });
      editRowsDataRef.current = data;

      setTimeout(() => {
        masterBatchHookForm.handleSubmit(() => {})();
      }, 0);
    }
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
  const clearEditPanel = () => {
    let emptyRow = JSON.parse(JSON.stringify(masterClass.emptyRow));
    Object.keys(emptyRow).forEach((i) => (emptyRow[i] = null));
    masterHookForm.reset({
      editRow: emptyRow,
    });
    setIsDirtyManual(false);
    editRowDataRef.current = {};

    setTimeout(() => {
      masterHookForm.handleSubmit(() => {})();
    }, 0);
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
    } else if (
      enableBatchSave &&
      (masterBatchHookForm.formState.isDirty || isDirtyManual)
    ) {
      swal
        .fire({
          icon: "info",
          title: "〔資料已修改〕尚未儲存！仍要繼續嗎？",
          showCancelButton: true,
        })
        .then((result) => {
          if (result.value) {
            masterBatchHookForm.reset();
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

  //列印時先確認是否有錯誤
  const onError = (errors) => {
    let firstErrorMsg = Object.values(errors.searchData)[0]?.message;
    if (firstErrorMsg) swal.fire(firstErrorMsg, "", "error");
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

        clearEditPanel();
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

            setTimeout(() => {
              masterHookForm.handleSubmit(() => {})();
            }, 0);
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
      if (ksiStatus === KsiEnum.status.browse) {
        l_delta.masterRow.oldRow = tableSelection;
      }

      if (ksiStatus === KsiEnum.status.edit) {
        l_delta.masterRow.oldRow = editRowDataRef.current;
      }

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
          if (ksiStatus === KsiEnum.status.edit) {
            setEditPanel(nextData);
          }
        } else {
          handleSetSelection({});
          if (ksiStatus === KsiEnum.status.edit) {
            btnEvents.doInsert();
          }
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
            handleSetKsiEnumStatus(KsiEnum.status.edit);
            setEditPanel(d.curRow);
            let newtableRow = [d.curRow, ...tableRow];
            setDataTable(newtableRow, totalRecords + 1);
          } else if (ksiStatus === KsiEnum.status.edit) {
            setEditPanel(d.curRow);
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
    goBack: () => {
      //返回
      checkisDirty(() => {
        handleSetKsiEnumStatus(KsiEnum.status.browse);
        clearEditPanel();
      });
      if (events.goBack) {
        events.goBack();
      }
    },

    doGoFirst: () => {
      //第一頁
      checkisDirty(() => {
        if (tableRow.length === 0) {
          return;
        }
        handleSetKsiEnumStatus(KsiEnum.status.edit);
        setEditPanel(tableRow[0]);
        handleSetSelection(tableRow[0]);
      });
    },
    doGoPrior: () => {
      //上一頁
      checkisDirty(() => {
        if (tableRow.length === 0) {
          return;
        }
        handleSetKsiEnumStatus(KsiEnum.status.edit);
        let index = tableRow.findIndex((x) => x == tableSelection);
        if (index > 0) {
          setEditPanel(tableRow[index - 1]);
          handleSetSelection(tableRow[index - 1]);
        } else {
          setEditPanel(tableRow[0]);
          handleSetSelection(tableRow[0]);
        }
      });
    },
    doGoNext: () => {
      //下一頁
      checkisDirty(() => {
        if (tableRow.length === 0) {
          return;
        }
        handleSetKsiEnumStatus(KsiEnum.status.edit);
        let index = tableRow.findIndex((x) => x == tableSelection);
        if (index < tableRow.length - 1) {
          setEditPanel(tableRow[index + 1]);
          handleSetSelection(tableRow[index + 1]);
        } else {
          setEditPanel(tableRow[tableRow.length - 1]);
          handleSetSelection(tableRow[tableRow.length - 1]);
        }
      });
    },
    doGoLast: () => {
      //最後一頁
      checkisDirty(() => {
        if (tableRow.length === 0) {
          return;
        }
        handleSetKsiEnumStatus(KsiEnum.status.edit);
        setEditPanel(tableRow[tableRow.length - 1]);
        handleSetSelection(tableRow[tableRow.length - 1]);
      });
    },
    //匯出Excel
    doExpXls: () => {
      let searchData = searchHookForm.getValues("searchData");
      const onDoExpXls = () => {
        _doExpXLS(
          searchData,
          COMMONREQUEST(progNo, nvl(show, false)),
          "XLS",
          events.expXLSing,
          events.expXlsedEvent,
          events.expXLSingError,
          setshowloading
        );
      };

      searchHookForm.handleSubmit(onDoExpXls, onError)();
    },
    //匯出Ods
    doExportODS: () => {
      let searchData = searchHookForm.getValues("searchData");
      const onDoExpXls = () => {
        _doExpXLS(
          searchData,
          COMMONREQUEST(progNo, nvl(show, false)),
          "ODS",
          events.expXLSing,
          events.expXlsedEvent,
          events.expXLSingError,
          setshowloading
        );
      };
      searchHookForm.handleSubmit(onDoExpXls, onError)();
    },
    //預覽;另存Pdf
    doPrint: (printType) => {
      let searchData = searchHookForm.getValues("searchData");
      const onDoPrint = () => {
        _doPrint(
          searchData,
          COMMONREQUEST(progNo, nvl(show, false)),
          printType,
          events.printing,
          events.printingError,
          events.printed,
          setshowloading
        );
      };

      searchHookForm.handleSubmit(onDoPrint, onError)();
    },
    // 批次存檔
    doBatchSave: () => {
      if (!enableBatchSave) return;

      let l_delta = newDeltaMD();
      l_delta.prog_No = progNo;
      l_delta.searchData = masterClass.searchData;
      l_delta.masterRow.newRow = {};

      const onBatchSave = (formData) => {
        let masterData = formData.editRows;
        //產生新增、修改之資料
        for (var j = 0; j < masterData.length; j++) {
          var l_row = masterData[j];
          //新增之明細
          if (isEmpty(l_row["ROWSEQ_O"])) {
            var l_deltaRow = newDeltaRow();
            l_deltaRow.newRow = l_row;
            l_deltaRow.oldRow = null;
            l_delta.masterRows.push(l_deltaRow);
          }
          //修改之明細
          else {
            var l_deltaRow = newDeltaRow();
            l_deltaRow.newRow = l_row;
            l_deltaRow.oldRow = getRowByField(
              "ROWSEQ_O",
              l_row["ROWSEQ_O"],
              editRowsDataRef.current
            );
            l_delta.masterRows.push(l_deltaRow);
          }
        }
        //產生刪除之資料
        for (var j = 0; j < editRowsDataRef.current.length; j++) {
          var l_row = editRowsDataRef.current[j];
          if (
            getRowByField("ROWSEQ_O", l_row["ROWSEQ_O"], masterData) == null
          ) {
            var l_deltaRow = newDeltaRow();
            l_deltaRow.newRow = null;
            l_deltaRow.oldRow = l_row;
            l_delta.masterRows.push(l_deltaRow);
          }
        }
        const onPostCompleted = (d, isReSearch) => {
          if (isReSearch) {
            events.doSearch();
          }
        };

        _doBatchSave(
          ksiStatus,
          l_delta,
          COMMONREQUEST(progNo, nvl(show, false)),
          onPostCompleted,
          events.posting,
          events.posted,
          events.posted_error
        );
      };
      if (isObjectEmpty(masterBatchHookForm.formState.errors)) {
        if (ksiStatus != KsiEnum.status.browse) return;
        masterBatchHookForm.handleSubmit(onBatchSave)();
      } else {
        let firstErrorItem = Object.values(
          masterBatchHookForm.formState.errors.editRows
        )[0];
        let firstErrorMsg =
          firstErrorItem[Object.keys(firstErrorItem)[0]]?.message;
        if (firstErrorMsg) swal.fire(firstErrorMsg, "", "error");
      }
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
      console.log("searchHookForm", searchHookForm);
      // 使用 handleSubmit 並手動檢查表單錯誤
      searchHookForm.handleSubmit(
        (formData) => {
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
              handleSetKsiEnumStatus(KsiEnum.status.browse);
              // 清除 isDirty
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
          onSave(formData);
        },
        (errors) => {
          // 如果表單有錯誤，顯示 swal 提示
          let firstErrorMsg = Object.values(errors.searchData || {})[0]
            ?.message;
          if (firstErrorMsg) {
            swal.fire(firstErrorMsg, "", "error");
          }
        }
      )();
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
    if (MenuState.menu.length > 0) {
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
   * 供外部使用的編輯方法
   */
  events.doEdit = (sender) => {
    if (tableSelection != null) {
      onEdit(tableSelection, sender);
    }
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
   * 供外部使用的取回方法
   */
  events.doGetRow_dblClick = (data) => {
    _doGetRow_dblClick(
      data,
      () => {
        setShow(false);
      },
      sender,
      quModalCallbackedEvent,
      events.quModalCallbacking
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
      setTimeout(() => {
        events.edited(l_arg);
      }, 0);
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
              status={ksiStatus}
              btnTypes={btnTypes}
              btnEvents={btnEvents}
              isDirty={masterHookForm.formState.isDirty}
              isDirtyMaster={
                enableBatchSave && masterBatchHookForm.formState.isDirty
              }
              rightNavBtn={renderRightNavBtn()}
              btnDisableGroup={btnDisableGroup}
              isDirtyManual={isDirtyManual}
              flag={flag}
              progNo={progNo}
            ></ButtonGroup>

            <label
              className={`control-label ${flag ? "" : "hidden"}`}
              style={{
                top: "75px",
                right: "200px",
                color: "#e8687c",
                border: "solid 3px #e8687c",
                padding: "5px",
                position: "absolute",
                zIndex: 1,
              }}
            >
              <span style={{ fontSize: "24px" }}>已鎖定</span>
            </label>

            <div
              className={`form-horizontal panelMaster pt-5 w-full ${
                ksiStatus === KsiEnum.status.insert ||
                ksiStatus === KsiEnum.status.edit
                  ? ""
                  : "hidden"
              }`}
            >
              {renderPanelMaster()}
            </div>

            <div
              className={`w-full overflow-x-hidden panelGridMaster ${
                ksiStatus === KsiEnum.status.insert ||
                ksiStatus === KsiEnum.status.edit
                  ? "hidden"
                  : ""
              } `}
            >
              {renderPanelGridMaster()}
              <DataTable
                scrollTop
                isSetCols={isSetCols}
                setIsSetCols={setIsSetCols}
                scrollable
                scrollHeight={dataTableScrollHeight}
                selectable
                columns={columnDefs}
                value={tableRow}
                totalRecord={totalRecords}
                selection={tableSelection}
                loading={loading}
                onSelectionChange={handleSetSelection}
                onDoubleClickRow={onDoubleClickRow}
                doubleClickRowMode={"event"}
                rowClassName={rowClassName}
                paginator={isPagingEnabled}
                lazy={isPagingEnabled}
                page={isPagingEnabled ? page : 0}
                pageSize={isPagingEnabled ? pageSize : tableRow.length}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                rowsPerPageOptions={[20, 50, 100]}
                resizableColumns
                progNo={progNo}
                count={count}
              />
              {renderPanelGridMasterBelow()}

              {/* 如果分頁器啟用，隱藏總筆數 */}
              {!isPagingEnabled && (
                <div
                  style={{
                    backgroundColor: "rgb(255, 255, 255)",
                    border: "1px solid #d4d4d4",
                    padding: "0 0 0 5px",
                    height: "50px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  總筆數: {totalRecords}
                </div>
              )}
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
  rowClassName: PropTypes.func,
  dataTableScrollHeight: PropTypes.string,
  setMasterClassOut: PropTypes.func,
  setStatusRef: PropTypes.func,
  isDirtyManual: PropTypes.bool,
  setIsDirtyManual: PropTypes.func,
  flag: PropTypes.string,
  disableDoubleClick: PropTypes.bool, // 新增屬性
};

export default MLayout;
