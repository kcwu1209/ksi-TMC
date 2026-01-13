import { KsiEnum } from "../Common/Config";
import { isEmpty, nvl } from "../Common/Function";
import swal from "../Common/SweetAlert";
import { HttpStatusCode } from "axios";
import { BASEURL } from "../Common/Const";
import { OTHERCOMMONREQUEST } from "../Common/Const";
import {
  copyValueWithExec,
  getRowByField,
  newDeltaDetail,
  newDeltaMD,
  newDeltaRow,
  newRow,
  setNewRowId,
} from "../assets/js/common";
import { store } from "../CustomHook/Redux/store";
import {
  clearDetailsData,
  loadDetailsData,
} from "../CustomHook/Redux/slice/MDLayout";

export const BACKENDVERSION = import.meta.env.VITE_BACKENDVERSION;
const tryCatch = (fun) => {
  try {
    fun();
  } catch (err) {
    console.error(err);
  }
};

/**
 *
 * @param {*} ksiEnumStatus
 * @param {*} l_delta
 * @param {import('axios').AxiosInstance} commonRequest
 * @param {Function} onPostCompleted  存檔成功後事件
 * @param {Function} postingEvent  (廣播)
 * @param {Function} postedEvent   (廣播)
 * @param {Function} postErrorEvent  (廣播)
 * @param {Array} detailsData 明細資料列
 * @param {Array} details 明細設定
 * @param {Array} detailsData_old 舊有的明細資料列
 */
const _doSave = async (
  ksiEnumStatus,
  l_delta,
  commonRequest,
  onPostCompleted,
  postingEvent,
  postedEvent,
  postErrorEvent,
  detailsData,
  details = [],
  detailsData_old = [],
  setshowloading
) => {
  l_delta = JSON.parse(JSON.stringify(l_delta));
  let l_arg = new Object();
  l_arg.status = ksiEnumStatus;
  // l_arg.oldRow = l_delta.masterRow.oldRow;
  // l_arg.newRow = l_delta.masterRow.newRow;
  l_arg.message = "";
  l_arg.cancel = false;
  l_arg.async = false;
  //const mdLayoutState = store.getState().mdLayout;
  detailsData = detailsData.map((item) => (isEmpty(item) ? [] : item));
  if (ksiEnumStatus === KsiEnum.status.insert) {
    l_arg.oldRow = l_delta.masterRow.oldRow;
    l_arg.newRow = l_delta.masterRow.newRow;
    //明細檔
    if (details.length > 0) {
      for (let i = 0; i < details.length; i++) {
        let l_deltaDetail = newDeltaDetail();
        l_deltaDetail.id = i.toString();
        for (let j = 0; j < detailsData[i].length; j++) {
          var l_deltaRow = newDeltaRow();
          l_deltaRow.newRow = detailsData[i][j];
          l_deltaDetail.rows.push(l_deltaRow);
        }
        l_delta.details.push(l_deltaDetail);
      }
    }
    const thenable = new Object();
    thenable.then = async () => {
      if (l_arg.cancel) {
        setshowloading(false);
        if (l_arg.message) {
          swal.fire({
            title: l_arg.message,
            icon: "warning",
          });
        }
        return;
      }

      try {
        let response = await commonRequest.post("/insert", l_delta);

        let l_argInserted = new Object();
        l_argInserted.msg = !response.message
          ? "存檔成功"
          : "存檔成功" + "\\n" + response.message;
        l_argInserted.status = ksiEnumStatus;
        l_argInserted.isShowMessage = true;
        l_argInserted.newRow = response.data.curRow;

        tryCatch(() => {
          setshowloading(false);

          if (postedEvent) {
            postedEvent(l_argInserted);
          }
        });

        tryCatch(() => onPostCompleted(response.data));

        if (l_argInserted.isShowMessage) {
          swal.fire(l_argInserted.msg, "", "success");
        }
      } catch (err) {
        let l_argEditError = new Object();
        l_argEditError.status = ksiEnumStatus;
        l_argEditError.oldRow = l_delta.masterRow.oldRow;
        l_argEditError.newRow = l_delta.masterRow.newRow;
        l_argEditError.msg =
          "新增資料時發生錯誤！" +
          "\n" +
          (err?.response?.data?.ExceptionMessage || err?.response?.data);
        l_argEditError.isShowMessage = true;

        tryCatch(() => {
          setshowloading(false);
          if (postErrorEvent) {
            postErrorEvent(l_argEditError);
          }
        });

        if (l_argEditError.isShowMessage) {
          swal.fire(l_argEditError.msg, "", "error");
        }
      }
    };

    l_arg.defer = thenable;
  } else if (ksiEnumStatus === KsiEnum.status.edit) {
    l_arg.oldRow = l_delta.masterRow.oldRow;
    l_arg.newRow = l_delta.masterRow.newRow;
    if (details.length > 0) {
      for (let i = 0; i < details.length; i++) {
        let l_deltaDetail = newDeltaDetail();
        l_deltaDetail.id = i.toString();
        for (let j = 0; j < detailsData[i].length; j++) {
          let l_row = detailsData[i][j];
          //新增之明細
          if (isEmpty(l_row["ROWSEQ_O"])) {
            let l_deltaRow = newDeltaRow();
            l_deltaRow.newRow = detailsData[i][j];
            l_deltaDetail.rows.push(l_deltaRow);
          }
          //修改之明細
          else {
            let l_deltaRow = newDeltaRow();
            l_deltaRow.newRow = l_row;
            l_deltaRow.oldRow = getRowByField(
              "ROWSEQ_O",
              l_row["ROWSEQ_O"],
              detailsData_old[i]
            );
            l_deltaDetail.rows.push(l_deltaRow);
          }
        }
        //產生刪除之資料
        for (let j = 0; j < detailsData_old[i].length; j++) {
          var l_row = detailsData_old[i][j];
          if (
            getRowByField("ROWSEQ_O", l_row["ROWSEQ_O"], detailsData[i]) == null
          ) {
            let l_deltaRow = newDeltaRow();
            l_deltaRow.newRow = null;
            l_deltaRow.oldRow = detailsData_old[i][j];
            l_deltaDetail.rows.push(l_deltaRow);
          }
        }
        l_delta.details.push(l_deltaDetail);
      }
    }

    const thenable = new Object();
    thenable.then = async () => {
      if (l_arg.cancel && l_arg.message) {
        swal.fire({
          title: l_arg.message,
          icon: "warning",
        });
        return;
      }

      try {
        let response = await commonRequest.post("/edit", l_delta);

        let l_argEdited = new Object();
        l_argEdited.msg = !response.message
          ? "存檔成功"
          : "存檔成功" + "\\n" + response.message;
        l_argEdited.status = ksiEnumStatus;
        l_argEdited.isShowMessage = true;
        l_argEdited.newRow = response.data.curRow;

        tryCatch(() => {
          setshowloading(false);
          if (postedEvent) {
            postedEvent(l_argEdited);
          }
        });

        tryCatch(() => onPostCompleted(response.data));

        if (l_argEdited.isShowMessage) {
          swal.fire(l_argEdited.msg, "", "success");
        }
        //執行捲動事件 scrolled ----------------
      } catch (err) {
        console.log("edit err obj", err);
        let l_argEditError = new Object();
        l_argEditError.status = ksiEnumStatus;
        l_argEditError.oldRow = l_delta.masterRow.oldRow;
        l_argEditError.newRow = l_delta.masterRow.newRow;
        l_argEditError.msg =
          "修改資料時發生錯誤！" +
          "\n" +
          (err?.response?.data?.ExceptionMessage || err?.response?.data);
        l_argEditError.isShowMessage = true;

        tryCatch(() => {
          setshowloading(false);
          if (postErrorEvent) {
            postErrorEvent(l_argEditError);
          }
        });

        if (l_argEditError.isShowMessage) {
          swal.fire(l_argEditError.msg, "", "error");
        }
      }
    };

    l_arg.defer = thenable;
  }

  tryCatch(() => {
    setshowloading(true);
    if (postingEvent) {
      postingEvent(l_arg, l_delta);
    }
  });

  if (l_arg.async === false) {
    setshowloading(false);
    Promise.resolve(l_arg.defer);
  }
};

/**
 *
 * @param {*} ksiEnumStatus
 * @param {*} l_delta
 * @param {import('axios').AxiosInstance} commonRequest
 * @param {Function} onPostCompleted  存檔成功後事件
 * @param {Function} postingEvent  (廣播)
 * @param {Function} postedEvent   (廣播)
 * @param {Function} postErrorEvent  (廣播)
 */
const _doBatchSave = async (
  ksiEnumStatus,
  l_delta,
  commonRequest,
  onPostCompleted,
  postingEvent,
  postedEvent,
  postErrorEvent,
  setshowloading
) => {
  l_delta = JSON.parse(JSON.stringify(l_delta));
  let l_arg = new Object();
  l_arg.status = ksiEnumStatus;
  l_arg.oldRow = null;
  l_arg.newRow = l_delta.masterRow.newRow;
  l_arg.rows = l_delta.masterRows;
  l_arg.message = "";
  l_arg.cancel = false;
  l_arg.async = false;

  const thenable = new Object();
  thenable.then = async () => {
    if (l_arg.cancel && l_arg.message) {
      setshowloading(false);
      swal.fire({
        title: l_arg.message,
        icon: "warning",
      });
      return;
    }

    try {
      let response = await commonRequest.post("/batchSave", l_delta);
      let doSaveSuccessMsg = !response.message
        ? "批次存檔成功"
        : "批次存檔成功" + "\n" + response.message;
      //執行存檔後事件
      var l_argPosted = new Object();
      l_argPosted.isShowMessage = true;
      l_argPosted.isReSearch = true;

      tryCatch(() => {
        setshowloading(false);
        if (postedEvent) {
          postedEvent(l_argPosted);
        }
      });

      if (l_argPosted.isShowMessage) {
        /*存檔成功！*/
        swal.fire(doSaveSuccessMsg, "", "success").then(
          function () {
            //自動查詢
            tryCatch(() =>
              onPostCompleted(response.data, l_argPosted.isReSearch)
            );
          },
          function () {}
        );
      } else {
        tryCatch(() => onPostCompleted(response.data, l_argPosted.isReSearch));
      }
    } catch (err) {
      let l_argError = new Object();
      l_argError.status = ksiEnumStatus;
      l_argError.error = err;
      l_argError.oldRow = l_delta.masterRow.oldRow;
      l_argError.newRow = l_delta.masterRow.newRow;
      l_argError.msg =
        "批次存檔資料時發生錯誤！" +
        "\n" +
        (err?.response?.data?.ExceptionMessage || err?.response?.data);
      l_argError.isShowMessage = true;

      tryCatch(() => {
        setshowloading(false);
        if (postErrorEvent) {
          postErrorEvent(l_argError);
        }
      });

      if (l_argError.isShowMessage) {
        swal.fire(l_argError.msg, "", "error");
      }
    }
  };

  l_arg.defer = thenable;

  tryCatch(() => {
    setshowloading(true);
    if (postingEvent) {
      postingEvent(l_arg);
    }
  });

  if (l_arg.async === false) {
    Promise.resolve(l_arg.defer);
  }
};

/**
 *
 * @param {*} l_delta 資料
 * @param {import('axios').AxiosInstance} commonRequest api
 * @param {Function} deletingEvent 刪除前事件(廣播)
 * @param {Function} deletedEvent 刪除後事件(廣播)
 * @param {Function} ondeleted 刪除成功後事件
 */
const _doDelete = async (
  l_delta,
  commonRequest,
  ondeleted,
  deletingEvent,
  deletedEvent,
  ksiStatus = KsiEnum.status.edit,
  details = [],
  detailsData_old = [],
  setshowloading
) => {
  l_delta = JSON.parse(JSON.stringify(l_delta));
  var l_arg = new Object();
  l_arg.oldRow = l_delta.masterRow.oldRow;
  l_arg.newRow = null;
  l_arg.alertMessage = "確定刪除資料?";
  l_arg.message = "";
  l_arg.cancel = false;

  //明細檔
  //const mdLayoutState = store.getState().mdLayout;
  if (details.length > 0) {
    //在GridMaster界面刪除資料(無Detail資料)
    if (ksiStatus == KsiEnum.status.browse) {
      l_delta.type = "DEL_D_ALL";
    }
    //在Edit Panel界面刪除資料(無Detail資料)
    else {
      for (let i = 0; i < details.length; i++) {
        let l_deltaDetail = newDeltaDetail();
        l_deltaDetail.id = i.toString();
        for (let j = 0; j < detailsData_old[i].length; j++) {
          let l_deltaRow = newDeltaRow();
          l_deltaRow.oldRow = detailsData_old[i][j];
          l_deltaDetail.rows.push(l_deltaRow);
        }
        l_delta.details.push(l_deltaDetail);
      }
    }
  }
  l_arg.async = false;

  const thenable = new Object();
  thenable.then = async () => {
    if (l_arg.cancel) {
      setshowloading(false);
      if (l_arg.message) {
        swal.fire({
          title: l_arg.message,
          icon: "warning",
        });
      }
      return;
    }
    swal
      .fire({
        title: l_arg.alertMessage,
        icon: "warning",
        showCancelButton: true,
      })
      .then(async (result) => {
        if (!result.value) {
          setshowloading(false);
          return false;
        }
        try {
          let response = await commonRequest.post("/delete", l_delta);
          if (response.status !== HttpStatusCode.Ok) {
            return;
          }

          var l_arg = new Object();
          l_arg.msg = "資料已刪除！";
          l_arg.oldRow = l_delta.masterRow.oldRow;
          l_arg.isShowMessage = true;

          tryCatch(() => {
            setshowloading(false);
            if (deletedEvent) {
              deletedEvent(l_arg);
            }
          });

          tryCatch(() => ondeleted());

          if (l_arg.isShowMessage) {
            swal.fire({
              title: l_arg.msg,
              icon: "success",
            });
          }

          return;
        } catch (err) {
          setshowloading(false);
          swal.fire({
            title:
              "刪除資料時發生錯誤!<br/>" +
              (err?.response?.data?.ExceptionMessage || err?.response?.data),
            icon: "error",
          });
          return;
        }
      });
  };

  l_arg.defer = thenable;

  //廣播
  tryCatch(() => {
    setshowloading(true);
    if (deletingEvent) {
      deletingEvent(l_arg);
    }
  });

  if (l_arg.async === false) {
    Promise.resolve(l_arg.defer);
  }
};

/**
 *
 * @param {Object} l_delta
 * @param {import('axios').AxiosInstance} commonRequest
 * @param {Function} onSearchCompleted 查詢成功後需要執行的function
 * @param {Function} searchingEvent  (廣播)
 * @param {Function} searchedEvent   (廣播)
 * @param {Function} searched_errorEvent   (廣播)
 */
const _onBtnSearchClick = async (
  l_delta,
  commonRequest,
  onSearchCompleted,
  searchingEvent,
  searchedEvent,
  searched_errorEvent,
  setLoading
) => {
  l_delta = JSON.parse(JSON.stringify(l_delta));
  let l_arg = new Object();
  l_arg.message = "";
  l_arg.cancel = false;
  l_arg.async = false;

  let thenable = new Object();

  thenable.then = async () => {
    if (l_arg.cancel) {
      setLoading(false);
      if (l_arg.message) {
        swal.fire({
          title: l_arg.message,
          icon: "warning",
        });
      }
      return;
    }
    _doSearch(
      l_delta,
      commonRequest,
      onSearchCompleted,
      searchedEvent,
      searched_errorEvent,
      setLoading
    );
  };

  l_arg.defer = thenable;

  if (searchingEvent) {
    //廣播
    tryCatch(() => searchingEvent(l_arg));
  }
  if (l_arg.async === false) {
    Promise.resolve(l_arg.defer);
  }
};

/**
 * 單純取資料return
 * @param {Object} l_delta
 * @param {import('axios').AxiosInstance} commonRequest
 * @param {Function} onSearchCompleted
 * @param {Function} searchedEvent   (廣播)
 * @param {Function} searched_errorEvent  (廣播)
 */
const _doSearch = async (
  l_delta,
  commonRequest,
  onSearchCompleted,
  searchedEvent,
  searched_errorEvent,
  setLoading
) => {
  let isSuccess = false;
  let response = null;
  try {
    if (setLoading) {
      setLoading(true);
    }
    response = await commonRequest.post("/search", l_delta);
    if (response.status === HttpStatusCode.Ok) {
      isSuccess = true;
    }
    return true;
  } catch (err) {
    var msg = "查詢資料時發生錯誤！";
    let l_arg2 = new Object();
    l_arg2.error = err.response.data;
    l_arg2.msg =
      msg +
      "\n" +
      (err?.response?.data?.ExceptionMessage || err?.response?.data);
    l_arg2.isShowMessage = true;

    tryCatch(() => {
      if (searched_errorEvent) {
        searched_errorEvent(l_arg2);
      }
    });

    if (l_arg2.isShowMessage) {
      swal.fire(l_arg2.msg, "", "error");
    }
    return false;
  } finally {
    if (setLoading) {
      setLoading(false);
    }
    if (isSuccess && response) {
      tryCatch(() => {
        if (searchedEvent) {
          searchedEvent(response.data);
        }
      });

      tryCatch(() => {
        if (onSearchCompleted) {
          onSearchCompleted(response.data);
        }
      });
    }
  }
};

/**
 * @param {Object} l_delta
 * @param {import('axios').AxiosInstance} commonRequest
 * @param {Function} onCopyed
 * @param {Function} copyingEvent   (廣播)
 * @param {Function} copyedEvent  (廣播)
 */
const _doCopy = (l_delta, onCopyed = () => {}, copyingEvent, copyedEvent) => {
  l_delta = JSON.parse(JSON.stringify(l_delta));

  let l_arg = new Object();
  l_arg.message = "";
  l_arg.cancel = false;
  l_arg.async = false;

  let thenable = new Object();

  thenable.then = async () => {
    if (l_arg.cancel) {
      if (l_arg.message) {
        swal.fire({
          title: l_arg.message,
          icon: "warning",
        });
      }
      return;
    }

    let l_arg2 = new Object();

    l_arg2.oldRow = null;
    l_arg2.newRow = l_delta;
    //l_arg2.details = $scope.details;
    //l_arg2.isFocusFirst = true;
    l_arg2.async = false;

    let thenable2 = new Object();
    thenable2.then = async () => {};

    l_arg2.defer = thenable2;

    tryCatch(() => {
      if (copyedEvent) {
        copyedEvent(l_arg2);
      }
    });

    tryCatch(() => onCopyed());

    if (l_arg2.async === false) {
      Promise.resolve(l_arg2.defer);
    }
  };

  l_arg.defer = thenable;

  tryCatch(() => {
    if (copyingEvent) {
      copyingEvent(l_arg);
    }
  });

  if (l_arg.async === false) {
    Promise.resolve(l_arg.defer);
  }
};

/**
 * 匯出Excel
 * @param {Object} searchData 匯出的查詢條件
 * @param {import('axios').AxiosInstance} commonRequest API路徑
 * @param {String} printType 列印的種類
 * @param {Function} expXlsingEvent 匯出前事件
 * @param {Function} expXlsedEvent 匯出後事件
 * @param {Function} expXlsingErrorEvent 匯出後錯誤事件
 * @returns
 */
const _doExpXLS = (
  searchData,
  commonRequest,
  printType,
  expXlsingEvent,
  expXlsedEvent,
  expXlsingErrorEvent,
  setshowloading
) => {
  if (isEmpty(searchData)) {
    return;
  }
  searchData = JSON.parse(JSON.stringify(searchData));
  let l_arg = new Object();
  l_arg.message = "";
  l_arg.cancel = false;
  l_arg.printType = printType;
  l_arg.newRow = searchData;

  let thenable = new Object();
  l_arg.async = false;
  thenable.then = async () => {
    if (l_arg.cancel) {
      setshowloading(false);
      if (l_arg.message) {
        swal.fire({
          title: l_arg.message,
          icon: "warning",
        });
        return;
      }
    }
    searchData.reportKind = KsiEnum.printType[l_arg.printType];
    let response = null;
    try {
      response = await commonRequest.post("/ExpXLS", searchData);
      //執行[匯出Excel檔案]後事件 expXLSed ---------------
      let l_successarg = new Object();
      l_successarg.fileName = response.data.FileName;
      l_successarg.saveName = response.data.SaveName;
      l_successarg.printType = printType;

      tryCatch(() => {
        setshowloading(false);
        if (expXlsedEvent) {
          expXlsedEvent(l_successarg);
        }
      });
      if (BACKENDVERSION === "netCore") {
        location.href =
          BASEURL +
          "/api/PrintServer/DownloadFile?FileName=" +
          l_successarg.fileName +
          "&SaveName=" +
          l_successarg.saveName;
      } else {
        location.href =
          BASEURL +
          "/api/apiSys/getFile?FileName=" +
          l_successarg.fileName +
          "&SaveName=" +
          l_successarg.saveName;
      }
    } catch (err) {
      let l_errarg = new Object();
      l_errarg.error = err;
      l_errarg.msg =
        "匯出Excel檔案時發生錯誤！\n" +
        (err?.response?.data?.ExceptionMessage || err?.response?.data);
      l_errarg.isShowMessage = true;

      tryCatch(() => {
        setshowloading(false);
        if (expXlsingErrorEvent) {
          expXlsingErrorEvent(l_errarg);
        }
      });

      if (typeof err.response.data != "undefined") {
        if (l_errarg.isShowMessage) {
          swal.fire({
            title: l_errarg.msg,
            icon: "error",
          });
        }
      }
    }
  };
  l_arg.defer = thenable;

  tryCatch(() => {
    setshowloading(true);
    if (expXlsingEvent) {
      expXlsingEvent(l_arg);
    }
  });

  if (l_arg.async === false) {
    Promise.resolve(l_arg.defer);
  }
};

/**
 * 列印(預覽、另存Pdf)
 * @param {Object} searchData 匯出的查詢條件
 * @param {import('axios').AxiosInstance} commonRequest API路徑
 * @param {string} printType 列印的種類
 * @param {Function} printingEvent 印出前事件
 * @param {Function} printingErrorEvent 印出失敗事件
 * @param {Function} printedEvent 印出成功事件
 * @param {Function} setshowloading 顯示loading畫面
 * @returns
 */
const _doPrint = (
  searchData,
  commonRequest,
  printType,
  printingEvent,
  printingErrorEvent,
  printedEvent,
  setshowloading
) => {
  if (isEmpty(searchData)) {
    return;
  }
  searchData = JSON.parse(JSON.stringify(searchData));

  //執行列印前事件 printing ---------------
  let l_arg = new Object();
  l_arg.message = "";
  l_arg.printType = printType;
  l_arg.cancel = false;
  l_arg.isConfirm = false;
  l_arg.newRow = searchData;

  let thenable = new Object();
  l_arg.async = false;
  thenable.then = async () => {
    if (l_arg.cancel) {
      setshowloading(false);
      if (l_arg.message) {
        swal.fire({
          title: l_arg.message,
          icon: "warning",
        });
        return;
      }
    }
    searchData.reportKind = KsiEnum.printType[l_arg.printType];
    let response = null;
    try {
      response = await commonRequest.post("/Print", searchData);
      let l_arg2 = new Object();
      l_arg2.isOK = true;
      l_arg2.data = response.data;

      tryCatch(() => {
        setshowloading(false);

        if (printedEvent) {
          printedEvent(l_arg2);
        }
      });

      //預覽
      if (printType == "PREVIEW") {
        const pdfBlobResp = await OTHERCOMMONREQUEST.post(
          "/api/PrintServer/ReportViewer?RptTitle=" +
            response.data.RptTitle +
            "&RptFileName=" +
            response.data.RptFileName,
          {},
          { responseType: "blob" }
        );
        const pdfBlob = new Blob([pdfBlobResp.data], {
          type: "application/pdf",
        });
        const pdfUrl = URL.createObjectURL(pdfBlob);
        var myWindow = window.open(
          pdfUrl,
          "",
          "top=20,left=150,width=800,height=600,scrollbars=no,resizable=yes,menubar=no,status=no, location=no, addressbar=no"
        );
        myWindow.focus();
        const checkWindowClosed = setInterval(() => {
          if (myWindow.closed) {
            clearInterval(checkWindowClosed);
            URL.revokeObjectURL(pdfUrl); // 释放 URL
          }
        }, 1000);
      } else {
        location.href =
          BASEURL +
          "/api/PrintServer/DownloadFile?SaveName=" +
          response.data.RptTitle +
          "&FileName=" +
          response.data.RptFileName;
      }
    } catch (err) {
      /*執行列印時發生錯誤！*/
      //執行列印時發生錯誤事件
      let l_errarg = new Object();
      l_errarg.error = err;
      l_errarg.msg =
        "執行列印時發生錯誤！\n" +
        (err?.response?.data?.ExceptionMessage || err?.response?.data);
      l_errarg.isShowMessage = true;

      tryCatch(() => {
        setshowloading(false);

        if (printingErrorEvent) {
          printingErrorEvent(l_errarg);
        }
      });

      if (typeof err.response.data != "undefined") {
        if (l_errarg.isShowMessage) {
          swal.fire({
            title: l_errarg.msg,
            icon: "error",
          });
        }
      }
    }
  };
  l_arg.defer = thenable;

  tryCatch(() => {
    setshowloading(true);

    if (printingEvent) {
      printingEvent(l_arg);
    }
  });

  if (l_arg.async == false) {
    Promise.resolve(l_arg.defer);
  }
};

/**
 * 刷新明細資料
 * @param {Object} searchData 查詢條件
 * @param {import('axios').AxiosInstance} commonRequest API路徑
 * @param {Object} a_oldRow 是否為編輯進來Detail
 * @param {Function} doRefreshDetailedEvent Grid資料載入後事件
 * @param {Function} onGetDetailDataEvent API取得明細資料列後的呼叫callback
 * @param {Array} details 明細設定
 * @param {Function} setDetailsData_Old DetailsData的State Action
 * @returns
 */
const _doRefreshDetail = async (
  searchData,
  commonRequest,
  a_oldRow,
  doRefreshDetailedEvent,
  onGetDetailDataEvent,
  details = [],
  setDetailsData_Old = () => {}
) => {
  searchData = JSON.parse(JSON.stringify(searchData));
  setDetailsData_Old([]);
  //若是新增，則清空Detail
  if (a_oldRow == null) {
    setDetailsData_Old([]);
    tryCatch(() => {
      if (doRefreshDetailedEvent) {
        doRefreshDetailedEvent(null);
      }
    });

    return;
  }
  //產生異動資料Delta
  //產生異動資料 delta ---------------
  let l_delta = newDeltaMD();
  l_delta.searchData = searchData;
  //單檔
  let masterDelta = newDeltaRow();
  masterDelta.oldRow = a_oldRow;
  masterDelta.newRow = null;
  l_delta.masterRow = masterDelta;
  //開始從Server取得Details資料
  try {
    let response = await commonRequest.post("detail", l_delta);
    //放入DetailsData Array
    for (let i = 0; i < details.length; i++) {
      setDetailsData_Old((value) => {
        value.push(response.data[i.toString()]);
        return value;
      });
    }
    //Grid資料載入後事件
    let l_arg = new Object();
    l_arg.async = false;
    let thenable = new Object();
    thenable.then = () => {
      for (let i = 0; i < details.length; i++) {
        onGetDetailDataEvent(response.data[i.toString()], i);
      }
    };
    l_arg.masterDelta = { ...l_delta.masterRow };
    l_arg.detailsData = response.data;
    l_arg.defer = thenable;
    tryCatch(() => {
      if (doRefreshDetailedEvent) {
        doRefreshDetailedEvent(l_arg);
      }

      if (l_arg.async == false) {
        Promise.resolve(l_arg.defer);
      }
    });
  } catch (err) {
    if (typeof err.response.data != "undefined") {
      swal.fire({
        title: "載入明細資料發生錯誤!",
        icon: "error",
      });
    }
  }
};

// const _doClearDetail = () => {
//   store.dispatch(clearDetailsData());
// };

/**
 * 新增一筆明細資料列
 * @param {Number} a_index 第幾個Details
 * @param {Number} status 目前的狀態，編輯or新增
 * @param {Array} gridDetails 對應到angular版的gridDetails
 * @param {Function} detailInsertingEvent 新增前事件
 * @param {Function} detailInsertedEvent 新增後事件
 * @param {Function} onAppendEvent 新增時callBack呼叫
 * @param {Object} a_srcRow 複製時所依據的源頭row
 * @param {Array} detailsData 當下的明細資料列
 * @param {Array} details 明細設定
 * @returns
 */
const _doInsDetailRow = (
  a_index,
  status,
  gridDetails = [],
  detailInsertingEvent,
  detailInsertedEvent,
  onAppendEvent,
  a_srcRow = {},
  detailsData,
  details = []
) => {
  //執行[明細新增前]事件 detailInserting ---------------
  let l_arg = new Object();
  l_arg.index = a_index;
  l_arg.status = status;
  l_arg.message = "";
  l_arg.cancel = false;
  tryCatch(() => {
    if (detailInsertingEvent) {
      detailInsertingEvent(l_arg);
    }
  });

  if (l_arg.cancel) {
    if (l_arg.message)
      swal.fire({
        title: l_arg.message,
        icon: "warning",
      });
    return;
  }

  //newRow for detail Insert Insert
  const dataIndex = gridDetails[a_index].dataIndex;
  let l_newRow = newRow(details[dataIndex].emptyRow);
  setNewRowId(l_newRow, detailsData);

  if (a_srcRow) {
    let l_noCopyField = nvl(details[dataIndex].noCopyField, []);
    l_noCopyField = l_noCopyField.concat([
      "ROWSEQ_O",
      "ROWSEQ",
      "UPD_NO",
      "UPD_DATE",
      "CRT_NO",
      "CRT_DATE",
    ]);
    copyValueWithExec(l_newRow, a_srcRow, l_noCopyField);
  }

  if (typeof gridDetails[a_index].events.changeScrollToIndex === "function") {
    gridDetails[a_index].events.changeScrollToIndex(detailsData.length);
  }

  onAppendEvent(dataIndex, l_newRow);

  //執行明細新增後事件 detail Insert----------------
  let l_arg2 = new Object();
  l_arg2.index = a_index;
  l_arg2.oldRow = null;
  l_arg2.newRow = l_newRow;
  tryCatch(() => {
    if (detailInsertedEvent) {
      detailInsertedEvent(l_arg2);
    }
  });
  return l_newRow;
};

const _doCopyDetailRowOne = (
  l_gridIndex,
  gridDetails = [],
  onAppendEvent,
  a_srcRow,
  details = [],
  hookForm
) => {
  let l_newRow = {
    ..._doInsDetailRow(
      l_gridIndex,
      null,
      gridDetails,
      null,
      null,
      onAppendEvent,
      a_srcRow,
      hookForm.getValues(`detailsData${l_gridIndex}`),
      details
    ),
  };
  return l_newRow;
};

/**
 * 明細複製Row
 * @param {Number} l_gridIndex 在明細頁為第幾個grid
 * @param {Object} oldRow 要複製的Row
 * @param {Array} gridDetails 對應到angular版的gridDetails
 * @param {Function} detailCopyedEvent 複製後事件
 * @param {Function} detailCopyingEvent 複製前事件
 *
 */
const _doCopyRow = (
  l_gridIndex,
  oldRow,
  gridDetails = [],
  detailCopyedEvent,
  detailCopyingEvent,
  onAppendEvent,
  details = [],
  hookForm
) => {
  let l_arg = new Object();
  l_arg.index = l_gridIndex;
  l_arg.oldRow = oldRow;
  l_arg.message = "";
  l_arg.cancel = false;

  let thenable = new Object();
  l_arg.async = false;
  thenable.then = async () => {
    if (l_arg.cancel) {
      if (l_arg.message) {
        swal.fire({
          title: l_arg.message,
          icon: "warning",
        });
        return;
      }
    }

    let l_newRow = _doCopyDetailRowOne(
      l_gridIndex,
      gridDetails,
      onAppendEvent,
      oldRow,
      details,
      hookForm
    );
    //執行明細[複製後]事件 detailCopyed ---------------
    let l_arg2 = new Object();
    l_arg2.index = l_gridIndex;
    l_arg2.oldRow = oldRow;
    l_arg2.newRow = l_newRow;
    tryCatch(() => {
      if (detailCopyedEvent) {
        detailCopyedEvent(l_arg2);
      }
    });
  };

  l_arg.defer = thenable;
  //執行明細[複製前]事件 detailCopying ---------------
  tryCatch(() => {
    if (detailCopyingEvent) {
      detailCopyingEvent(l_arg);
    }
  });

  if (l_arg.async == false) {
    Promise.resolve(l_arg.defer);
  }
};

/**
 * 明細資料刪除多筆
 * @param {Number} a_index 第幾個Details
 * @param {Number} status 目前的狀態，編輯or新增
 * @param {Function} multiDetailDeletingEvent 多筆刪除前事件
 * @param {Function} multiDetailDeletedEvent 多筆刪除後事件
 * @param {Array} selections 選擇的資料列
 * @param {Function} setSelections 選擇的資料列函式
 * @param {Array} masterData 當前的明細Table資料列
 * @param {Function} removeFunc react hook form的remove函式
 * @returns
 */
const _doDelMutiDetailRow = function (
  a_index,
  status,
  multiDetailDeletingEvent,
  multiDetailDeletedEvent,
  selections,
  setSelections,
  masterData = [],
  removeFunc
) {
  let l_arg = new Object();
  l_arg.index = a_index;
  l_arg.status = status;
  l_arg.alertMessage = "確定刪除選擇資料?";
  l_arg.message = "";
  l_arg.cancel = false;
  //執行[明細多筆刪除前]事件 multiDetailDeleting ---------------
  tryCatch(() => {
    if (multiDetailDeletingEvent) {
      multiDetailDeletingEvent(l_arg);
    }
  });
  if (l_arg.cancel) {
    if (l_arg.message) {
      swal.fire({
        title: l_arg.message,
        icon: "warning",
      });
    }
    return;
  }
  if (Array.isArray(selections)) {
    if (selections.length < 1) {
      swal.fire({
        title: "無資料可供刪除!",
        icon: "warning",
      });
      return;
    }
  }

  swal
    .fire({
      title: "確定刪除選擇資料?",
      icon: "warning",
      showCancelButton: true,
    })
    .then((res) => {
      if (res.value) {
        for (let i = masterData.length - 1; i >= 0; i--) {
          var l_rowId = masterData[i]["ROWSEQ"];
          for (var l_row in selections) {
            if (selections[l_row]["ROWSEQ"] == l_rowId) {
              removeFunc(i);
            }
          }
        }
        setSelections([]);

        //執行[主檔多筆刪除後]事件 multiDeleted ---------------
        let l_arg = new Object();
        l_arg.status = status;
        l_arg.index = a_index;
        tryCatch(() => {
          if (multiDetailDeletedEvent) {
            multiDetailDeletedEvent(l_arg);
          }
        });
      }
    });
};

const _doDelDetailRowOne = (rowIdx, removeFunc) => {
  var l_index = rowIdx;
  removeFunc(l_index); // 調用 remove 函數
};

const _doRemoveRow = (
  rowIdx,
  removeFunc,
  l_gridIndex,
  detailDeletingEvent,
  detailDeletedEvent
) => {
  let l_arg = new Object();
  l_arg.message = "";
  l_arg.cancel = false;
  let thenable = new Object();
  l_arg.async = false;

  thenable.then = async () => {
    if (l_arg.cancel) {
      if (l_arg.message) {
        swal.fire({
          title: l_arg.message,
          icon: "warning",
        });
      }
      return;
    }

    // 執行刪除操作並觸發刪除後事件
    _doDelDetailRowOne(rowIdx, removeFunc);

    // 執行明細刪除後事件
    let l_arg2 = new Object();
    l_arg2.index = l_gridIndex;
    // l_arg2.status = $scope.status;
    tryCatch(() => {
      if (detailDeletedEvent) {
        detailDeletedEvent(); // 確保在刪除後觸發事件
      }
    });
  };

  l_arg.defer = thenable;

  swal
    .fire({
      title: "確定刪除資料!",
      icon: "warning",
      showCancelButton: true,
    })
    .then((res) => {
      if (res.value) {
        if (detailDeletingEvent) {
          detailDeletingEvent(l_arg);
        }
        if (l_arg.async == false) {
          Promise.resolve(l_arg.defer);
        }
      }
    });
};

const newArg_Callback = (sender = "") => {
  let l_arg = new Object();
  l_arg.dst = sender.toUpperCase();
  l_arg.cancel = false;
  l_arg.rows = [];
  l_arg.oldRow = null;
  return l_arg;
};

/**
 * QuModal雙點擊Row事件
 * @param {Object} a_row 雙點擊的row
 * @param {Function} hideQuModal 關閉QuModal事件
 * @param {string} sender QuModal的sender名稱
 * @param {Function} quModalCallbackedEvent 關閉前事件
 * @param {Function} quModalCallbackingEvent 關閉後事件
 */
const _doGetRow_dblClick = (
  a_row,
  hideQuModal = () => {},
  sender = "",
  quModalCallbackedEvent,
  quModalCallbackingEvent
) => {
  let l_arg = newArg_Callback(sender);
  l_arg.oldRow = a_row;
  l_arg.async = false;

  let thenable = new Object();
  thenable.then = () => {
    hideQuModal();
    tryCatch(() => {
      if (quModalCallbackedEvent) {
        quModalCallbackedEvent(l_arg);
      }
    });
  };

  l_arg.defer = thenable;
  tryCatch(() => {
    if (quModalCallbackingEvent) {
      quModalCallbackingEvent(l_arg);
    }
  });
  if (l_arg.async == false) {
    Promise.resolve(l_arg.defer);
  }
};

const _doQuModal = (
  sender = "",
  quModalingEvent,
  quModalInitedEvent,
  showQuModal = () => {}
) => {
  let l_arg = new Object();
  l_arg.oldRow = new Object(); //oldRow用來傳遞欄位
  l_arg.sender = sender.toUpperCase();

  tryCatch(() => {
    if (quModalingEvent) {
      quModalingEvent(l_arg);
    }
  });
  showQuModal(l_arg);
  // tryCatch(() => {
  //   if (quModalInitedEvent) {
  //     quModalInitedEvent(l_arg);
  //   }
  // });
};

/**
 * QuModal checkbox 選擇Row後的確定事件
 * @param {Array} selectedItems 目前選擇的多筆資料列
 * @param {Function} hideQuModal 關閉QuModal事件
 * @param {String} sender QuModal的sender名稱
 * @param {Function} quModalCallbackedEvent 關閉前事件
 * @param {Function} quModalCallbackingEvent 關閉後事件
 */
const _doGetMultiRow = (
  selectedItems = [],
  hideQuModal = () => {},
  sender = "",
  quModalCallbackedEvent,
  quModalCallbackingEvent
) => {
  let l_arg = newArg_Callback(sender);
  l_arg.rows = selectedItems;
  l_arg.async = false;

  let thenable = new Object();
  thenable.then = () => {
    hideQuModal();
    tryCatch(() => {
      if (quModalCallbackedEvent) {
        quModalCallbackedEvent(l_arg);
      }
    });
  };

  l_arg.defer = thenable;
  tryCatch(() => {
    if (quModalCallbackingEvent) {
      quModalCallbackingEvent(l_arg);
    }
  });
  if (l_arg.async == false) {
    Promise.resolve(l_arg.defer);
  }
};

/**
 * 上傳檔案
 * @param {Function} uploadingEvent 上傳前事件
 * @param {Function} uploadedEvent 上傳後事件
 * @returns
 */
const _doUpload = async (uploadingEvent, uploadedEvent, setshowloading) => {
  //執行確定前事件 uploading ---------------
  let l_arg = new Object();
  l_arg.message = "";
  l_arg.cancel = false;
  l_arg.files = [];

  tryCatch(() => {
    setshowloading(true);
    if (uploadingEvent) {
      uploadingEvent(l_arg);
    }
  });
  if (l_arg.cancel) {
    setshowloading(false);
    if (l_arg.message)
      swal.fire({
        title: l_arg.message,
        icon: "warning",
      });
    return;
  }
  if (l_arg.files.length == 0) {
    /*請選擇檔案以供上傳！*/
    setshowloading(false);
    swal.fire({
      title: "請選擇檔案以供上傳",
      icon: "warning",
    });
    return;
  }

  let l_fd = new FormData();
  l_arg.files.forEach((a_fileName) => {
    l_fd.append("files", a_fileName);
  });
  try {
    let response = await OTHERCOMMONREQUEST.post(
      "/api/UpLoad/UpLoadFile",
      l_fd
    );

    //取得執行批次處理結果 uploaded---------------
    let l_arg = new Object();
    l_arg.files = response.data;
    l_arg.isShowMessage = true;
    l_arg.message = "";

    tryCatch(() => {
      setshowloading(false);
      if (uploadedEvent) {
        uploadedEvent(l_arg);
      }
    });
  } catch (err) {
    setshowloading(false);
    if (typeof err.message != "undefined") {
      swal.fire({
        title: "上傳作業失敗！" + "\n" + err.message,
        icon: "error",
      });
    }
  }
};

/**
 * 批次處理
 * @param {import('axios').AxiosInstance} commonRequest
 * @param {Object} searchData 帶入的searchData
 * @param {Function} batchOKingEvent 批次處理前事件
 * @param {Function} batchOKedEvent 批次處理後事件
 */
const _doBatchOK = (
  commonRequest,
  searchData,
  batchOKingEvent,
  batchOKedEvent,
  setshowloading
) => {
  //執行確定前事件 batchOKing ---------------
  let l_arg = new Object();
  l_arg.message = "";
  l_arg.cancel = false;

  l_arg.async = false;

  let thenable = new Object();
  thenable.then = async () => {
    if (l_arg.cancel) {
      setshowloading(false);
      if (l_arg.message)
        swal.fire({
          title: l_arg.message,
          icon: "warning",
        });
      return;
    }

    try {
      let response = await commonRequest.post("/batchOK", searchData);
      let l_arg = new Object();
      l_arg.isShowMessage = true;
      l_arg.message = "";
      l_arg.oldRow = response.data;
      tryCatch(() => {
        setshowloading(false);
        if (batchOKedEvent) {
          batchOKedEvent(l_arg);
        }
      });
      if (l_arg.message == "")
        /*作業完成！*/
        l_arg.message = "作業完成!";
      if (l_arg.isShowMessage)
        swal.fire({
          title: l_arg.message,
          icon: "success",
        });
    } catch (err) {
      if (typeof err.message != "undefined") {
        setshowloading(false);
        swal.fire({
          title: "作業失敗！" + "\n" + err.message,
          icon: "error",
        });
      }
    }
  };
  l_arg.defer = thenable;

  tryCatch(() => {
    setshowloading(true);
    if (batchOKingEvent) {
      batchOKingEvent(l_arg);
    }
  });

  if (l_arg.async == false) {
    Promise.resolve(l_arg.defer);
  }
};

/**
 * 單純取資料return
 * @param {import('axios').AxiosInstance} commonRequest
 * @param {Function} searchData
 * @param {Function} impMasterXLSedEvent   (廣播)
 * @param {Function} impMasterXLS_errorEvent  (廣播)
 */
const _doImpMasterXLS = async (
  commonRequest,
  searchData,
  impMasterXLSedEvent,
  impMasterXLS_errorEvent,
  setshowloading
) => {
  let isSuccess = false;
  let response = null;
  try {
    setshowloading(true);
    response = await commonRequest.post("/ImpMasterXls", searchData);
    if (response.status === HttpStatusCode.Ok) {
      isSuccess = true;
    }
    return true;
  } catch (err) {
    var msg = "上傳作業時發生錯誤！";
    let l_arg2 = new Object();
    l_arg2.error = err.response.data;
    l_arg2.msg =
      msg +
      "\n" +
      (err?.response?.data?.ExceptionMessage || err?.response?.data);
    l_arg2.isShowMessage = true;

    tryCatch(() => {
      setshowloading(false);
      if (impMasterXLS_errorEvent) {
        impMasterXLS_errorEvent(l_arg2);
      }
    });

    if (l_arg2.isShowMessage) {
      swal.fire(l_arg2.msg, "", "error");
    }
    return false;
  } finally {
    if (isSuccess && response) {
      swal.fire("已成功匯入", "", "success");
      tryCatch(() => {
        setshowloading(false);
        if (impMasterXLSedEvent) {
          impMasterXLSedEvent(response.data);
        }
      });
    }
  }
};

export {
  _doSave,
  _doDelete,
  _doSearch,
  _onBtnSearchClick,
  _doExpXLS,
  _doPrint,
  _doCopy,
  _doRefreshDetail,
  _doInsDetailRow,
  _doCopyRow,
  _doDelMutiDetailRow,
  _doRemoveRow,
  _doGetRow_dblClick,
  _doQuModal,
  _doGetMultiRow,
  _doUpload,
  _doBatchOK,
  _doBatchSave,
  _doImpMasterXLS,
};
