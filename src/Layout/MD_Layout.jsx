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
  _doRefreshDetail,
  _doCopy,
  _doImpMasterXLS,
  _doUpload,
} from "./mylib";
import { COMMONREQUEST } from "../Common/Const";
import Modal from "../Component/Modal";
import swal from "../Common/SweetAlert";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { loadDetails } from "../CustomHook/Redux/slice/MDLayout";
import { isObjectEmpty, nvl, findLabelByUrlInArray, isEmpty } from "../Common/Function";
import { LoadingContext } from "../Views/Shared/Layout";

/**
 * @param {{
 * progNo:string,
 * title:string,
 * btnTypes: Array<Number>,
 * events:object,
 * columnDefs:Array,
 * setOpData:Function,
 * masterHookForm: import("react-hook-form").UseFormReturn,
 * searchHookForm: import("react-hook-form").UseFormReturn
 * detailsDataHooks: Array<import("react-hook-form").UseFormReturn>
 * setStatus:Function,
 * setRowData:Function,
 * selection:Object,
 * setSelection:Function,
 * rowClassName: Function
 * }} props
 * @returns
 */
const MDLayout = ({
  progNo,
  title,
  btnTypes,
  events,
  columnDefs,
  setOpData = () => {},
  masterHookForm,
  searchHookForm,
  detailsDataHooks = [],
  setStatus = () => {},
  setRowData = () => {},
  setSelection = () => {},
  rowClassName = () => {
    return "";
  }, // 設定 DataTable.rowClassName
  children,
  //加入按鈕顯示判斷
  btnDisableGroup,
  setMasterClassOut = () => {},
  //第一筆資料點選的CallBackFunction
  setFirstDetailsRowSelection = {},
  //取得最新狀態(廣播事件)
  setStatusRef = () => {},
  isDirtyManual = false,
  setIsDirtyManual = () => {},
  details = [],
  setDetails = () => {},
  isSetCols = false,
  setIsSetCols = () => {},
  tmpValueSave = false,
  searchedDoEdit = false,
  flag,
}) => {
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
    noEditField: [],
    noEditButInsertField: [],
    notNullField: [],
    searchData: {},
    totalCount: null,
    masterData: [],
    opData: {},
  });
  const [detailsData_old, setDetailsData_Old] = useState([]);
  //查詢Modal show state
  const [searchModal, setSearchModal] = useState(false);
  // 列印 Modal show state
  const [exportModal, setExportModal] = useState(false);
  //儲存目前editRowData
  const editRowDataRef = useRef(null);
  //init flag
  const initRef = useRef(null);

  //#region Redux State處理
  // const mdLayoutState = useSelector((state) => state.mdLayout);
  // const dispatch = useDispatch();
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

  //#region detail datatable state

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
      COMMONREQUEST(progNo),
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
   * @param {object} masterData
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
    setSelection(JSON.parse(JSON.stringify(data)));
  };

  const onEdit = async (data, sender) => {
    handleSetKsiEnumStatus(KsiEnum.status.edit);
    if (events.editing) {
      let l_arg = new Object();
      l_arg.message = ""; // 取消訊息
      l_arg.cancel = false; // 是否取消
      l_arg.newRow = data; // 雙擊的列資料
      l_arg.sender = sender; // 觸發來源
      // 編輯前事件
      events.editing(l_arg);
      if (l_arg.cancel) {
        handleSetKsiEnumStatus(KsiEnum.status.browse);
        if (l_arg.message != "") {
          swal.fire(l_arg.message, "", "warning");
        }
        return;
      }
    }
    let detailsDataG = [];
    await _doRefreshDetail(
      searchHookForm.getValues("searchData"),
      COMMONREQUEST(progNo),
      data,
      events.doRefreshDetailed,
      (detailsData, gridIndex) => {
        detailsDataG.push(detailsData);
      },
      searchedDoEdit ? detailsDataHooks : details,
      setDetailsData_Old
    );
    setEditPanel(data, detailsDataG);
    if (events.edited) {
      setTimeout(() => {
        events.edited();
      }, 0);
    }
  };

  /**
   * 雙點事件 => 進入編輯模式
   * @param {object} data
   */
  const onDoubleClickRow = (data) => {
    onEdit(data, "DoubleClick");
  };

  /**
   * 統一的set 設定datatable資料
   * @param {object} data
   */
  const handleSetDataRow = (data) => {
    setTableRow(data);
    setRowData(JSON.parse(JSON.stringify(data)));
  };

  //#endregion

  const handleSetKsiEnumStatus = (status) => {
    setKsiStatus(status);
    //外部
    setStatus(status);
    setStatusRef(status);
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
    //dispatch(loadDetails(data.details));
    setDetails(data.details);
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
    events.inited(data);
  };

  /**
   * EditPanel 設資料方法
   * @param {object} data  editRow Data
   */
  const setEditPanel = (data, detailsData, isTriggerEdited = true) => {
    let emptyRow = JSON.parse(JSON.stringify(masterClass.emptyRow));
    Object.keys(emptyRow).forEach((i) => (emptyRow[i] = null));
    let o = detailsDataHooks.reduce((obj, item, index) => {
      obj[`detailsData${index}`] = [];
      return obj;
    }, {});

    masterHookForm.reset({
      editRow: emptyRow,
      ...o,
    });
    setIsDirtyManual(false);

    editRowDataRef.current = {};

    setTimeout(() => {
      o = detailsDataHooks.reduce((obj, item, index) => {
        obj[`detailsData${index}`] = detailsData[index];
        return obj;
      }, {});

      onScrolled(data);
      if (isTriggerEdited) {
        onEdited(JSON.parse(JSON.stringify(data)), data);
      }
      masterHookForm.reset({
        editRow: data,
        ...o,
      });

      if (!isObjectEmpty(setFirstDetailsRowSelection)) {
        setTimeout(() => {
          for (let l_gridIndex in setFirstDetailsRowSelection) {
            setFirstDetailsRowSelection[l_gridIndex](detailsData[l_gridIndex]);
          }
        }, 0);
      }
      editRowDataRef.current = data;
      masterHookForm.handleSubmit(() => {})(); //為了trigger form validation
    }, 0);
  };

  /**
   * 清除EditPanel方法
   */
  const clearEditPanel = () => {
    let emptyRow = JSON.parse(JSON.stringify(masterClass.emptyRow));
    Object.keys(emptyRow).forEach((i) => (emptyRow[i] = null));
    let o = detailsDataHooks.reduce((obj, item, index) => {
      obj[`detailsData${index}`] = [];
      return obj;
    }, {});
    masterHookForm.reset({
      editRow: emptyRow,
      ...o,
    });
    setIsDirtyManual(false);

    editRowDataRef.current = {};

    setTimeout(() => {
      masterHookForm.handleSubmit(() => {})();
    }, 0);
  };

  /**
   * 檢查是否更動過 提示訊息
   * @param {Function} callbackFun
   */
  const checkisDirty = (callbackFun) => {
    if (!isObjectEmpty(masterHookForm.formState.dirtyFields) || isDirtyManual) {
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

        clearEditPanel();
        handleSetKsiEnumStatus(KsiEnum.status.insert);
        onScrolled(masterClass.emptyRow);

        _doRefreshDetail(
          searchHookForm.getValues("searchData"),
          COMMONREQUEST(progNo),
          null,
          events.doRefreshDetailed,
          () => {},
          details,
          setDetailsData_Old
        );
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
        swal.fire("doDeleteNoDataMsg 目前無資料可刪除", "", "info");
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
        let index = tableRow.findIndex((x) => x == l_delta.masterRow.oldRow);
        let newTableRow = tableRow.filter((x) => x != l_delta.masterRow.oldRow);
        setDataTable(newTableRow, totalRecords - 1, false);

        //設定selection到哪一筆資料
        if (newTableRow.length > 0) {
          let nextData = index === 0 ? newTableRow[0] : newTableRow[index - 1];
          handleSetSelection(nextData);
          if (ksiStatus === KsiEnum.status.edit) {
            //setEditPanel(nextData);
            onEdit(nextData, "DoubleClick");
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
        COMMONREQUEST(progNo),
        ondeleted,
        events.deleting,
        events.deleted,
        ksiStatus,
        details,
        detailsData_old,
        setshowloading
      );
    },
    doSave: () => {
      let l_delta = newDeltaMD();
      l_delta.prog_No = progNo;
      l_delta.searchData = masterClass.searchData;

      const onSave = (formData) => {
        l_delta.masterRow.oldRow = editRowDataRef.current;
        let emptyRow = JSON.parse(JSON.stringify(masterClass.emptyRow));
        Object.assign(emptyRow, formData.editRow);
        l_delta.masterRow.newRow = emptyRow;

        const onSaveComplete = async (d) => {
          let detailsDataG = [];
          if (ksiStatus === KsiEnum.status.insert) {
            handleSetKsiEnumStatus(KsiEnum.status.edit);
            await _doRefreshDetail(
              searchHookForm.getValues("searchData"),
              COMMONREQUEST(progNo),
              d.curRow,
              events.doRefreshDetailed,
              (detailsData, gridIndex) => {
                detailsDataG.push(detailsData);
              },
              details,
              setDetailsData_Old
            );
            setEditPanel(d.curRow, detailsDataG);
            let newtableRow = [d.curRow, ...tableRow];
            setDataTable(newtableRow, totalRecords + 1);
          } else if (ksiStatus === KsiEnum.status.edit) {
            await _doRefreshDetail(
              searchHookForm.getValues("searchData"),
              COMMONREQUEST(progNo),
              d.curRow,
              events.doRefreshDetailed,
              (detailsData, gridIndex) => {
                detailsDataG.push(detailsData);
              },
              details,
              setDetailsData_Old
            );
            setEditPanel(d.curRow, detailsDataG);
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

        const detailsDataFields = Object.keys(formData).filter(
          (x) => x.substring(0, "detailsData".length) == "detailsData"
        );
        detailsDataFields.sort();
        let detailsData = detailsDataFields.map((item) => {
          return formData[item];
        });

        _doSave(
          ksiStatus,
          l_delta,
          COMMONREQUEST(progNo),
          onSaveComplete,
          events.posting,
          events.posted,
          events.posted_error,
          detailsData,
          details,
          detailsData_old,
          setshowloading
        );
      };
      if (tmpValueSave) {
        onSave(masterHookForm.getValues());
        return;
      }

      // if (masterHookForm.getValues("detailsData0").length === 0) {
      //   let masterErrorMsg = "";
      //   masterErrorMsg = "須新增一筆明細";
      //   if (masterErrorMsg) swal.fire(masterErrorMsg, "", "error");
      // } else 
      if (isObjectEmpty(masterHookForm.formState.errors)) {
        masterHookForm.handleSubmit(onSave)();
      } else {
        const errors = masterHookForm.formState.errors;
        let masterErrorMsg = "";
        if (errors.editRow) {
          masterErrorMsg = Object.values(errors.editRow)[0]?.message;
        }
        if (errors?.detailsSelected && errors.detailsSelected[0]) {
          masterErrorMsg =
            Object.values(errors.detailsSelected[0])[0]?.ref.name +
            "=" +
            Object.values(errors.detailsSelected[0])[0]?.message;
        }
        // if (masterHookForm.getValues("detailsData0").length === 0) {
        //   masterErrorMsg = "須新增一筆傳票明細";
        // }
        if (masterErrorMsg) swal.fire(masterErrorMsg, "", "error");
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

          let l_noCopyField_D = [];

          for (let i = 0; i < details.length; i++) {
            l_noCopyField_D = nvl(details.noCopyField, []);
            l_noCopyField_D = l_noCopyField_D.concat([
              "ROWSEQ_O",
              "UPD_NO",
              "UPD_DATE",
              "CRT_NO",
              "CRT_DATE",
            ]);
            for (
              let j = 0;
              j < masterHookForm.getValues(`detailsData.${i}`).length;
              j++
            ) {
              let row = masterHookForm.getValues(`detailsData.${i}`)[j];
              l_noCopyField_D.forEach((x) => {
                row[x] = null;
                detailsDataHooks[i].update(j, row);
              });
            }
          }
          setEditPanel(
            editRowNow,
            masterHookForm.getValues("detailsData").map((item) => {
              return item.value;
            }),
            false
          );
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
      // 返回
      checkisDirty(() => {
        // 用戶確認返回後的處理邏輯
        handleSetKsiEnumStatus(KsiEnum.status.browse);
        clearEditPanel();

        if (events.goBack) {
          events.goBack();
        }

        // 在確認返回後執行 doSearch
        events.doSearch();
      });
    },

    doGoFirst: () => {
      //第一頁
      checkisDirty(async () => {
        if (tableRow.length === 0) {
          return;
        }
        clearEditPanel();
        await onEdit(tableRow[0], "FirstData");
        handleSetSelection(tableRow[0]);
        // let detailsDataG = [];
        // await _doRefreshDetail(
        //   searchHookForm.getValues("searchData"),
        //   COMMONREQUEST(progNo),
        //   tableRow[0],
        //   events.doRefreshDetailed,
        //   (detailsData, gridIndex) => {
        //     detailsDataG.push(detailsData);
        //   },
        //   details,
        //   setDetailsData_Old
        // );
        // handleSetKsiEnumStatus(KsiEnum.status.edit);
        // setEditPanel(tableRow[0], detailsDataG);
        // handleSetSelection(tableRow[0]);
      });
    },
    doGoPrior: () => {
      //上一頁
      checkisDirty(async () => {
        if (tableRow.length === 0) {
          return;
        }
        handleSetKsiEnumStatus(KsiEnum.status.edit);
        let index = tableRow.findIndex((x) => x == tableSelection);
        let detailsDataG = [];
        if (index > 0) {
          clearEditPanel();
          await onEdit(tableRow[index - 1], "PriorData");
          handleSetSelection(tableRow[index - 1]);
        } else {
          clearEditPanel();
          await onEdit(tableRow[0], "PriorData");
          handleSetSelection(tableRow[0]);
        }
      });
    },
    doGoNext: () => {
      //下一頁
      checkisDirty(async () => {
        if (tableRow.length === 0) {
          return;
        }
        handleSetKsiEnumStatus(KsiEnum.status.edit);
        let index = tableRow.findIndex((x) => x == tableSelection);
        let detailsDataG = [];
        if (index < tableRow.length - 1) {
          clearEditPanel();
          await onEdit(tableRow[index + 1], "NextData");
          handleSetSelection(tableRow[index + 1]);
        } else {
          clearEditPanel();
          await onEdit(tableRow[tableRow.length - 1], "NextData");
          handleSetSelection(tableRow[tableRow.length - 1]);
          // await _doRefreshDetail(
          //   searchHookForm.getValues("searchData"),
          //   COMMONREQUEST(progNo),
          //   tableRow[tableRow.length - 1],
          //   events.doRefreshDetailed,
          //   (detailsData, gridIndex) => {
          //     detailsDataG.push(detailsData);
          //   },
          //   details,
          //   setDetailsData_Old
          // );
          // setEditPanel(tableRow[tableRow.length - 1], detailsDataG);
          // handleSetSelection(tableRow[tableRow.length - 1]);
        }
      });
    },
    doGoLast: () => {
      //最後一頁
      checkisDirty(async () => {
        if (tableRow.length === 0) {
          return;
        }
        clearEditPanel();
        await onEdit(tableRow[tableRow.length - 1], "LastData");
        handleSetSelection(tableRow[tableRow.length - 1]);
        // let detailsDataG = [];
        // await _doRefreshDetail(
        //   searchHookForm.getValues("searchData"),
        //   COMMONREQUEST(progNo),
        //   tableRow[tableRow.length - 1],
        //   events.doRefreshDetailed,
        //   (detailsData, gridIndex) => {
        //     detailsDataG.push(detailsData);
        //   },
        //   details,
        //   setDetailsData_Old
        // );
        // handleSetKsiEnumStatus(KsiEnum.status.edit);
        // setEditPanel(tableRow[tableRow.length - 1], detailsDataG);
        // handleSetSelection(tableRow[tableRow.length - 1]);
      });
    },
    //匯出Excel
    doExpXls: () => {
      let searchData = searchHookForm.getValues("searchData");
      _doExpXLS(
        searchData,
        COMMONREQUEST(progNo),
        "XLS",
        events.expXLSing,
        events.expXlsedEvent,
        events.expXLSingError
      );
    },
    //匯出Ods
    doExportODS: () => {
      let searchData = searchHookForm.getValues("searchData");
      _doExpXLS(
        searchData,
        COMMONREQUEST(progNo),
        "ODS",
        events.expXLSing,
        events.expXlsedEvent,
        events.expXLSingError
      );
    },
    //預覽;另存Pdf
    doPrint: (printType) => {
      let searchData = searchHookForm.getValues("searchData");
      _doPrint(
        searchData,
        COMMONREQUEST(progNo),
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
      (child) => child.type.name === MDLayout.panelGridMaster.name
    );
  };
  const renderPanelMaster = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === MDLayout.panelMaster.name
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
          COMMONREQUEST(progNo),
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
          (child) => child.type.name === MDLayout.panelSearch.name
        )}
      </Modal>
    );
  };

  const renderRightNavBtn = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === MDLayout.rightNavBtn.name
    );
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
      //若在檔案中searched有將doEdit改為true，則自動進入編輯模式
      if (data.masterData && data.masterData.length > 0 && data.doEdit) {
        onEdit(data.masterData[0], "DoubleClick");
      }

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
      COMMONREQUEST(progNo),
      onSearchCompleted,
      () => {},
      events.searched,
      events.searched_error,
      setLoading
    );
  };

  (events.doSave = () => {
    let l_delta = newDeltaMD();
    l_delta.prog_No = progNo;
    l_delta.searchData = masterClass.searchData;

    const onSave = (formData) => {
      l_delta.masterRow.oldRow = editRowDataRef.current;
      let emptyRow = JSON.parse(JSON.stringify(masterClass.emptyRow));
      Object.assign(emptyRow, formData.editRow);
      l_delta.masterRow.newRow = emptyRow;

      const onSaveComplete = async (d) => {
        let detailsDataG = [];
        if (ksiStatus === KsiEnum.status.insert) {
          handleSetKsiEnumStatus(KsiEnum.status.edit);
          await _doRefreshDetail(
            searchHookForm.getValues("searchData"),
            COMMONREQUEST(progNo),
            d.curRow,
            events.doRefreshDetailed,
            (detailsData, gridIndex) => {
              detailsDataG.push(detailsData);
            },
            details,
            setDetailsData_Old
          );
          setEditPanel(d.curRow, detailsDataG);
          let newtableRow = [d.curRow, ...tableRow];
          setDataTable(newtableRow, totalRecords + 1);
        } else if (ksiStatus === KsiEnum.status.edit) {
          await _doRefreshDetail(
            searchHookForm.getValues("searchData"),
            COMMONREQUEST(progNo),
            d.curRow,
            events.doRefreshDetailed,
            (detailsData, gridIndex) => {
              detailsDataG.push(detailsData);
            },
            details,
            setDetailsData_Old
          );
          setEditPanel(d.curRow, detailsDataG);
          let index = tableRow.findIndex((x) => x == l_delta.masterRow.oldRow);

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

      const detailsDataFields = Object.keys(formData).filter(
        (x) => x.substring(0, "detailsData".length) == "detailsData"
      );
      detailsDataFields.sort();
      let detailsData = detailsDataFields.map((item) => {
        return formData[item];
      });

      _doSave(
        ksiStatus,
        l_delta,
        COMMONREQUEST(progNo),
        onSaveComplete,
        events.posting,
        events.posted,
        events.posted_error,
        detailsData,
        details,
        detailsData_old,
        setshowloading
      );
    };
    if (tmpValueSave) {
      onSave(masterHookForm.getValues());
      return;
    }

    // if (masterHookForm.getValues("detailsData0").length === 0) {
    //   let masterErrorMsg = "";
    //   masterErrorMsg = "須新增一筆明細";
    //   if (masterErrorMsg) swal.fire(masterErrorMsg, "", "error");
    // } else 
    if (isObjectEmpty(masterHookForm.formState.errors)) {
      masterHookForm.handleSubmit(onSave)();
    } else {
      const errors = masterHookForm.formState.errors;
      let masterErrorMsg = "";
      if (errors.editRow) {
        masterErrorMsg = Object.values(errors.editRow)[0]?.message;
      }
      if (errors?.detailsSelected && errors.detailsSelected[0]) {
        masterErrorMsg =
          Object.values(errors.detailsSelected[0])[0]?.ref.name +
          "=" +
          Object.values(errors.detailsSelected[0])[0]?.message;
      }
      // if (masterHookForm.getValues("detailsData0").length === 0) {
      //   masterErrorMsg = "須新增一筆傳票明細";
      // }
      if (masterErrorMsg) swal.fire(masterErrorMsg, "", "error");
    }
  }),
    /**

   * 供外部使用的新增方法
   */
    (events.doInsert = () => {
      btnEvents.doInsert();
    });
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
   * 供外部使用的列印方法
   */
  events.doPrint = (printType) => {
    let searchData = searchHookForm.getValues("searchData");
    _doPrint(
      searchData,
      COMMONREQUEST(progNo),
      printType,
      events.printing,
      events.printingError,
      events.printed,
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
    const fetchInitData = async () => {
      let response = await COMMONREQUEST(progNo).get("/init");
      if (response.status === HttpStatusCode.Ok) {
        layoutInit(response.data);
      }
    };
    fetchInitData();
  }, []);

  return (
    <>
      {loaded ? (
        <>
          <Container>
            <Title>{nvl(sortTitle, title)}</Title>
            <ButtonGroup
              status={ksiStatus}
              btnTypes={btnTypes}
              btnEvents={btnEvents}
              isDirty={!isObjectEmpty(masterHookForm.formState.dirtyFields)}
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
                scrollable
                scrollHeight={"400px"}
                selectable
                isSetCols={isSetCols}
                setIsSetCols={setIsSetCols}
                columns={columnDefs}
                value={tableRow}
                totalRecord={totalRecords}
                selection={tableSelection}
                loading={loading}
                onSelectionChange={handleSetSelection}
                onDoubleClickRow={onDoubleClickRow}
                doubleClickRowMode={"event"}
                rowClassName={rowClassName}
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
MDLayout.panelGridMaster = panelGridMaster;
MDLayout.panelMaster = panelMaster;
MDLayout.panelSearch = panelSearch;
MDLayout.rightNavBtn = rightNavBtn;

MDLayout.propTypes = {
  title: PropTypes.string.isRequired,
  progNo: PropTypes.string.isRequired,
  btnTypes: PropTypes.arrayOf(PropTypes.number).isRequired,
  events: PropTypes.objectOf(PropTypes.func),
  columnDefs: PropTypes.array.isRequired,
  masterHookForm: PropTypes.object.isRequired,
  searchHookForm: PropTypes.object.isRequired,
  detailsDataHooks: PropTypes.array.isRequired,
  setOpData: PropTypes.func,
  setStatus: PropTypes.func,
  setRowData: PropTypes.func,
  selection: PropTypes.object.isRequired,
  setSelection: PropTypes.func.isRequired,
  rowClassName: PropTypes.func,
  children: PropTypes.node.isRequired,
  btnDisableGroup: PropTypes.array,
  setFirstDetailsRowSelection: PropTypes.object,
  setMasterClassOut: PropTypes.func,
  setStatusRef: PropTypes.func,
  details: PropTypes.array.isRequired,
  setDetails: PropTypes.func.isRequired,
  isDirtyManual: PropTypes.bool,
  tmpValueSave: PropTypes.bool,
  searchedDoEdit: PropTypes.bool,
  setIsDirtyManual: PropTypes.func,
  flag: PropTypes.string,
};

export default MDLayout;
