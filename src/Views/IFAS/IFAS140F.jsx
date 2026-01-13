import { useState, useContext, Children } from "react";
import MS_Layout from "../../Layout/MS_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { doQuOther, COMMONREQUEST } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown";
import QuModal, { QuBtn, QuModalContext } from "../../Component/QuModal";
import { isEmpty } from "../../Common/Function";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleXmark } from "@fortawesome/free-solid-svg-icons";
import Modal from "../../Component/Modal";
import { _doExpXLS } from "../../Layout/mylib";
import {
  faDownload,
  faUpload,
  faRotate,
} from "@fortawesome/free-solid-svg-icons";

const Index = () => {
  const progNo = "IFAS140F";

  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "BMWORK5_FUND_NAME",
      width: "230px",
      header: "基金別",
    },
    {
      field: "BMWORK5_CODE_NAME",
      width: "200px",
      header: "收支科目",
    },
    {
      field: "BMWORK5_USE_NAME",
      width: "200px",
      header: "用途別",
    },
    {
      field: "BMWORK5_BUDGV2",
      width: "130px",
      header: "調整預算數",
      type: "money",
    },
    {
      field: "BMWORK_BUDGV2",
      width: "130px",
      header: "原編預算數",
      type: "money",
    },
    {
      field: "BMWORK5_RANGE",
      width: "130px",
      header: "增減(調整-原始)",
      type: "money",
    },
  ];
  const [isShow1, setIsShow1] = useState(false);
  const [isShow2, setIsShow2] = useState(false);
  const [fileValue, setFileValue] = useState(null);
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [9, 11];

  const masterHookForm = useForm();
  const searchHookForm = useForm();
  //const searchData = masterHookForm.getValues("searchData");

  const [opData, setOpData] = useState([]);
  const [status, setStatus] = useState(KsiEnum.status.insert);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});
  const [YEAR, setYEAR] = useState("");
  const [FUND, setFUND] = useState("");
  const searchData = searchHookForm.getValues("searchData");

  const events = {
    scrolled: (a_arg) => {},
    inited: (a_arg) => {
      //查詢條件顯示
      // setYEAR(YEAR);
      // setFUND(FUND);
      // masterHookForm.setValue("editRow.BMWORK_YEAR", YEAR);
      // masterHookForm.setValue("editRow.BMWORK_FUND", FUND);
    },
    searching: (a_arg) => {},
    /**
     *
     * @param {Array} a_arg
     */
    searched: () => {
      setYEAR(searchData?.BMWORK5_YEAR);
      setFUND(searchData?.BMWORK5_FUND);
    },
    doRefreshOpDataed: (a_arg) => {},
    searched_error: (a_arg) => {},
    Inserting: (a_arg) => {
      //查詢條件顯示
      // setYEAR(YEAR);
      // setFUND(FUND);
      // masterHookForm.setValue("editRow.BMWORK_YEAR", YEAR);
      // masterHookForm.setValue("editRow.BMWORK_FUND", FUND);
    },
    inserted: () => {
      masterHookForm.setValue("editRow.BMWORK_YEAR", YEAR);
      masterHookForm.setValue("editRow.BMWORK_FUND", FUND);
      masterHookForm.setValue("editRow.BMWORK_ORGANO", "00");
      masterHookForm.setValue("editRow.BMWORK_STAGE", "1");
      masterHookForm.setValue("editRow.BMWORK_VERSION", "1");
      masterHookForm.setValue("editRow.BMWORK_PKIND", "");
      masterHookForm.setValue("editRow.BMWORK_WUNIT", "");
      masterHookForm.setValue("editRow.BMWORK_WUNTNAME", "");
      masterHookForm.setValue("editRow.BMWORK_WUNIT1", "");
      masterHookForm.setValue("editRow.BMWORK_WUNTNAME1", "");
      masterHookForm.setValue("editRow.BMWORK_AMOUNT", 0);
      masterHookForm.setValue("editRow.BMWORK_COST", 0);
      masterHookForm.setValue("editRow.BMWORK_BUDG", 0);
      masterHookForm.setValue("editRow.BMWORK_BUDGF1", 0);
      masterHookForm.setValue("editRow.BMWORK_BUDGF2", 0);
      masterHookForm.setValue("editRow.BMWORK_BUDGF", 0);
      masterHookForm.setValue("editRow.BMWORK_BUDGV1", 0);
      masterHookForm.setValue("editRow.BMWORK_BUDGV2", 0);
      masterHookForm.setValue("editRow.BMWORK_BUDGV", 0);
      masterHookForm.setValue("editRow.BMWORK_LAMOUNT", 0);
      masterHookForm.setValue("editRow.BMWORK_LCOST", 0);
      masterHookForm.setValue("editRow.BMWORK_LBUDG", 0);
      masterHookForm.setValue("editRow.BMWORK_LBUDGF", 0);
      masterHookForm.setValue("editRow.BMWORK_LBUDGV", 0);
      masterHookForm.setValue("editRow.BMWORK_PAMOUNT", 0);
      masterHookForm.setValue("editRow.BMWORK_PCOST", 0);
      masterHookForm.setValue("editRow.BMWORK_PFNL", 0);
      masterHookForm.setValue("editRow.BMWORK_PFNLF", 0);
      masterHookForm.setValue("editRow.BMWORK_PFNLV", 0);
      masterHookForm.setValue("editRow.BMWORK_COMM", "");
      GET_DL_CODE(YEAR, FUND);
    },
    /**
     * QuModal查詢子視窗接收資料事件 quModalInited 將初始值放入查詢畫面欄位
     * @param {Array} a_arg
     */
    quModalInited: (a_arg) => {
      //查詢條件顯示
      setYEAR(a_arg.initialValue.searchData.BMWORK_YEAR);
      setFUND(a_arg.initialValue.searchData.BMWORK_FUND);

      searchHookForm.setValue(
        "searchData.BMWORK5_YEAR",
        a_arg.initialValue.searchData.BMWORK_YEAR
      );
      events.doSearch();
      // masterHookForm.setValue(
      //   "editRow.BMWORK_FUND",
      //   a_arg.initialValue.searchData.BMWORK_FUND
      // );
      // GET_DL_CODE(
      //   a_arg.initialValue.searchData.BMWORK_YEAR,
      //   a_arg.initialValue.searchData.BMWORK_FUND
      // );
    },
    edited: (a_arg) => {},
    posting: (a_arg) => {},
    /**
     * 存檔後事件 posted
     * @param {Array} a_arg
     */
    posted: (a_arg) => {
      setShow(false); //選擇後關閉視窗
      // GET_DATA();
    },
    posted_error: (a_arg) => {},
    deleting: (a_arg) => {},
    deleted: (a_arg) => {},
    copying: (a_arg) => {},
    copyed: (a_arg) => {},
    /**
     * QuModal查詢子視窗回傳資料事件 quModalCallbacked
     * @param {Array} a_arg
     */
    quModalCallbacked: () => {},
    /**
     * QuModal查詢子視窗回傳資料前事件 quModalCallbacking
     * 檢查欲回傳之資料、或加入額外欲回傳的資料、或將回傳的資料加工
     * @param {Array} a_arg
     */
    quModalCallbacking: () => {},
    uploadingEvent: (l_arg) => {
      //上傳前動作
      var Errmsg = "";
      if (isEmpty(fileValue)) {
        Errmsg = Errmsg + "請選擇檔案以供上傳！<br/>";
      } else {
        var FILE_EXT = fileValue.name.split(".");
        var FILE_SIZE = fileValue.size;

        if (FILE_SIZE > 52428800) {
          Errmsg = Errmsg + "檔案大小不可超過50MB！<br/>";
        }
        if (FILE_EXT[FILE_EXT.length - 1] != "xlsx") {
          Errmsg = Errmsg + "副檔名非xlsx，請檢查檔案！<br/>";
        }
      }
      if (Errmsg != "") {
        l_arg.message = "執行匯入時，<br/>" + Errmsg;
        l_arg.cancel = true;
      } else {
        l_arg.files.push(fileValue);
      }
    },
    uploadedEvent: (l_arg) => {
      //上傳後動作
      searchData.file_name = l_arg.files[0];
      if (!isEmpty(searchData.file_name)) {
        if (rowData.length > 0) {
          l_arg.async = true;
          swal
            .fire({
              title:
                "欲匯入之「" +
                YEAR +
                "年」資料已存在，請確認是否刪除舊資料匯入此檔案?",
              text: "",
              icon: "warning",
              showCancelButton: true,
              confirmButtonText: "確定",
              cancelButtonText: "取消",
            })
            .then(function (res) {
              if (res.value) {
                events.doImpMasterXLS();
              }
            });
        } else {
          events.doImpMasterXLS();
        }
      } else {
        l_arg.async = true;
        swal.fire("請選擇檔案。", "", "warning");
      }
    },
    impMasterXLSedEvent: () => {
      events.doSearch();
    },
  };
  const {
    show,
    setShow,
    sender,
    quModalCallbackedEvent,
    quModalCallbackingEvent,
    isMultiSelect,
    isAutoSearch,
    setQuModalInitedEvent,
  } = useContext(QuModalContext) || {};

  //開啟自定義視窗
  const openModal = () => {
    setIsShow1(true); //開啟 modal
  };

  //按下自定義視窗的確定按鈕
  const Submit = () => {
    const searchData = searchHookForm.getValues("searchData");
    _doExpXLS(
      searchData,
      COMMONREQUEST(progNo),
      "PREVIEW",
      events.printing,
      events.printingError
    );
  };

  //按下自定義視窗的取消、X按鈕
  const Cancel = () => {
    setIsShow1(false); //關閉 modal
  };
  //匯入功能Modal
  const ModalProps = {
    title: "選擇檔案(限定副檔名.xlsx)",
    show: isShow1,
    className: "mt-[8%]",
    setShow: setIsShow1,
    submit: Submit,
    cancel: Cancel,
    onClose: Cancel,
  };

  //開啟自定義視窗
  const openModal2 = () => {
    setIsShow2(true); //開啟 modal
  };

  //按下自定義視窗的確定按鈕
  const Submit2 = () => {
    events.doUpload();
  };

  //按下自定義視窗的取消、X按鈕
  const Cancel2 = () => {
    setIsShow2(false); //關閉 modal
  };
  //匯入功能Modal
  const ModalProps2 = {
    title: "請輸入匯出範本條件",
    show: isShow2,
    className: "mt-[8%]",
    setShow: setIsShow2,
    submit: Submit2,
    cancel: Cancel2,
    onClose: Cancel2,
  };

  //關閉視窗
  const CLOSE = () => {
    setShow(false);
  }; //選擇後關閉視窗};

  //年度、基金別→科目下拉(編輯)
  const GET_DL_CODE = (YEAR, FUND) => {
    let delta = newDeltaQuOther();
    delta.name = "GET_CODE"; //指定那一個查詢
    delta.oldRow["BMWORK_YEAR"] = YEAR;
    delta.oldRow["BMWORK_FUND"] = FUND;
    doQuOther(progNo, delta).then((result) => {
      setOpData((prevState) => ({
        ...prevState,
        DL_BMWORK_CODE: result.DL_BMWORK_CODE,
      }));
    });
  };

  //科目下拉→用途別科目下拉(編輯)
  const GET_DL_USE = () => {
    let delta = newDeltaQuOther();
    delta.name = "GET_USE"; //指定查詢
    delta.oldRow["BMWORK_YEAR"] = masterHookForm.getValues(
      "editRow.BMWORK_YEAR"
    );
    delta.oldRow["BMWORK_FUND"] = masterHookForm.getValues(
      "editRow.BMWORK_FUND"
    );
    delta.oldRow["BMWORK_CODE"] = isEmpty(
      masterHookForm.getValues("editRow.BMWORK_CODE")
    )
      ? ""
      : masterHookForm.getValues("editRow.BMWORK_CODE");
    doQuOther(progNo, delta).then((result) => {
      opData.DL_BMWORK_USE = result.DL_BMWORK_USE;
      if (
        masterHookForm
          .getValues("editRow.BMWORK_CODE")
          .toString()
          .substring(0, 1) == "4"
      ) {
        masterHookForm.setValue(
          "editRow.BMWORK_USE",
          opData.DL_BMWORK_USE[0].KEY
        );
      } else {
        masterHookForm.setValue("editRow.BMWORK_USE", null);
      }
    });
  };

  //科目下拉→用途別科目下拉(查詢)
  const GET_QL_USE = () => {
    var l_delta = newDeltaQuOther();
    l_delta.name = "GET_USE"; // 指定查詢
    l_delta.oldRow.BMWORK5_YEAR = searchHookForm.getValues(
      "searchData.BMWORK5_YEAR"
    );
    l_delta.oldRow.BMWORK5_CODE = isEmpty(
      searchHookForm.getValues("searchData.BMWORK5_CODE")
    )
      ? ""
      : searchHookForm.getValues("searchData.BMWORK5_CODE");

    doQuOther(progNo, l_delta).then(function (result) {
      // 使用 setOpData 更新 opData
      setOpData((prevData) => ({
        ...prevData,
        QL_BMWORK5_USE: result.GET_USE,
      }));

      // 判斷下拉是否有資料、原選取值是否還可選
      if (
        result.GET_USE !== "" &&
        !result.GET_USE.find(
          (item) =>
            item.KEY === searchHookForm.getValues("searchData.BMWORK5_USE")
        )
      ) {
        // 預設帶入第一筆
        searchHookForm.setValue(
          "searchData.BMWORK5_USE",
          result.GET_USE[0].KEY
        );
      }
    });
  };

  //更新調整數
  const UPD_DATA = () => {
    if (rowData.length == 0) {
      swal.fire("尚無資料，請先執行匯入。", "", "").catch(swal.noop);
    } else {
      swal
        .fire({
          title: "確定要更新調整數嗎？收支、現流、餘絀會一併更新！",
          text: "",
          icon: "info",
          showCancelButton: true,
          confirmButtonText: "確定",
          cancelButtonText: "取消",
        })
        .then(() => {
          let delta = newDeltaQuOther();
          delta.name = "UPD_DATA"; //指定查詢
          delta.oldRow["BMWORK5_YEAR"] = YEAR;
          doQuOther(progNo, delta).then((result) => {
            if (result.msg == "") {
              swal
                .fire("資料更新完成!", "", "success")
                .then(() => {
                  events.doSearch();
                  // mScope.doSearch();//呼叫主程式(COFAB001F)重新查詢
                })
                .catch(swal.noop);
            } else {
              swal.fire(result.msg, "", "error").catch(swal.noop);
            }
          });
        });
    }
  };

  //各層級生成
  // const GET_DATA = () => {
  //   let msg = "";
  //   if (isEmpty(masterHookForm.getValues("editRow.BMWORK_CODE"))) {
  //     msg += "[科目]不可空白!<br/>";
  //   }
  //   if (msg != "") {
  //     swal.fire(msg, "", "warning").catch(swal.noop);
  //     return;
  //   }

  //   let delta = newDeltaQuOther();
  //   delta.name = "GET_DATA"; //指定查詢
  //   delta.oldRow["BMWORK_YEAR"] = masterHookForm.getValues(
  //     "editRow.BMWORK_YEAR"
  //   );
  //   delta.oldRow["BMWORK_FUND"] = masterHookForm.getValues(
  //     "editRow.BMWORK_FUND"
  //   );
  //   doQuOther(progNo, delta).then((result) => {
  //     if (result.result == "") {
  //       swal
  //         .fire("資料生成完成！", "", "success")
  //         .then(() => {
  //           // doGetRow_dblClick();
  //           // events.doSearch();
  //         })
  //         .catch(swal.noop);
  //       setShow(false); //選擇後關閉視窗
  //     } else {
  //       swal.fire(result.result, "", "error").catch(swal.noop);
  //     }
  //   });
  //   //
  // };

  const { initialValue } = useContext(QuModalContext);

  return (
    <>
      <MS_Layout
        title={`收支預算明細調整(IFAS140F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        events={events}
        setOpData={setOpData}
        setStatus={setStatus}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
        <MS_Layout.rightNavBtn>
          <div
            className={
              "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1 pl-0.5"
            }
          >
            <button className={"web-btn btn-main"} onClick={openModal2}>
              <FontAwesomeIcon icon={faUpload} />
              <span>匯入</span>
            </button>
          </div>
          <Modal {...ModalProps2}>
            <div className="w-[200px] md:w-[500px]">
              <>
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-8 sm:col-span-8 md:col-span-6 lg:col-span-6 xl:col-span-12">
                    <Input type="file" setValue={setFileValue} accept=".xlsx" />
                  </div>
                </div>
              </>
            </div>
          </Modal>

          <div
            className={
              "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title pr-1"
            }
          >
            <button className={"web-btn btn-main"} onClick={openModal}>
              <FontAwesomeIcon icon={faDownload} />
              <span>範本</span>
            </button>
          </div>
          <Modal {...ModalProps}>
            <div className="w-[200px] md:w-[600px]">
              <Controller
                control={searchHookForm.control}
                name="searchData.BMWORK5_CODE"
                render={({ field: { onChange, value } }) => (
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title">
                      <label className="control-label required-label">
                        收支科目
                      </label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-8">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.QL_BMWORK5_CODE}
                        onChange={() => GET_QL_USE()}
                        placeholder={"選擇..."}
                        clearable={true}
                      />
                    </div>
                  </div>
                )}
              />
            </div>
            <div>
              <Controller
                control={searchHookForm.control}
                name="searchData.BMWORK5_USE"
                render={({ field: { onChange, value } }) => (
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title">
                      <label className="control-label required-label">
                        用途別
                      </label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-8">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.QL_BMWORK5_USE}
                        placeholder={"選擇..."}
                        clearable={true}
                      />
                    </div>
                  </div>
                )}
              />
            </div>
          </Modal>
          <div
            className={
              "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title pr-1"
            }
          >
            <button className={"web-btn btn-main"} onClick={() => UPD_DATA()}>
              <FontAwesomeIcon icon={faRotate} />
              <span>更新調整數</span>
            </button>
          </div>
          <div
            className={
              "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title"
            }
          >
            <button className={"web-btn btn-main"} onClick={() => CLOSE()}>
              <FontAwesomeIcon icon={faCircleXmark}></FontAwesomeIcon>
              <span>關閉</span>
            </button>
          </div>
        </MS_Layout.rightNavBtn>
        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MS_Layout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">預算年度</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={YEAR}
                setValue={setYEAR}
                type="text"
                disabled={true}
              />
            </div>
          </div>
        </MS_Layout.panelGridMaster>
        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MS_Layout.panelMaster>
          <div
            className="pb-3"
            style={{ backgroundColor: "#feffdf", height: "100px" }}
          >
            {/* <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.BMWORK_YEAR"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label">預算年度</label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_BMWORK_YEAR}
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.BMWORK_FUND"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label">基金別</label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_BMWORK_FUND}
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
          </div> */}
            <Controller
              control={masterHookForm.control}
              name="editRow.BMWORK5_CODE"
              rules={{
                required: { value: true, message: "【科目】不可空白!" },
              }}
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label required-label">
                      收支科目
                    </label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_BMWORK5_CODE}
                      onChange={() => {
                        GET_DL_USE();
                      }}
                      // disabled={status == KsiEnum.status.browse}
                    />
                  </div>
                </div>
              )}
            />
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="editRow.BMWORK5_USE"
                rules={{
                  required: { value: false, message: "【用途別】不可空白!" },
                }}
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-1 control-title">
                      <label className="control-label required-label">
                        用途別
                      </label>
                    </div>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-7">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_BMWORK5_USE}
                        // onChange={() => {
                        //   GET_DL_CODE(YEAR, FUND);
                        // }}
                        // disabled={status == KsiEnum.status.browse}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="editRow.BMWORK5_BUDGV2"
                rules={{
                  required: {
                    value: false,
                    message: "【調整數合計】不可空白!",
                  },
                }}
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-2 control-title">
                      <label className="control-label">調整數合計</label>
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
                      <Input
                        value={value}
                        setValue={onChange}
                        type="number"
                        isThousandedNumber
                      />
                    </div>
                  </>
                )}
              />
            </div>
          </div>
        </MS_Layout.panelMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MS_Layout.panelSearch>
          {
            <Controller
              control={searchHookForm.control}
              name="searchData.BMWORK5_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-5 control-title">
                    <label className="control-label required-label">
                      預算年度
                    </label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_BMWORK5_YEAR}
                    />
                  </div>
                </div>
              )}
            />
          }
        </MS_Layout.panelSearch>
      </MS_Layout>
    </>
  );
};

export default Index;
