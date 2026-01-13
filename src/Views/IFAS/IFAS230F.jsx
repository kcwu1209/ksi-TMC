import { useState, useContext } from "react";
import MM_Layout from "../../Layout/MM_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { DatePicker } from "../../Component/Calendar";
import RadioGroup from "../../Component/Radio";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { doQuOther, doRefreshOpData } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown";
import QuModal, { QuBtn, QuModalContext } from "../../Component/QuModal";
import { isEmpty } from "../../Common/Function";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleXmark } from "@fortawesome/free-solid-svg-icons";

const Index = () => {
  const progNo = "IFAS230F";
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

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [5, 9];

  const masterHookForm = useForm();
  const searchHookForm = useForm();

  const [opData, setOpData] = useState([]);
  const [status, setStatus] = useState(KsiEnum.status.insert);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});
  const [YEAR, setYEAR] = useState("");
  const [FUND, setFUND] = useState("");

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
    searched: (a_arg) => {},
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

      masterHookForm.setValue(
        "editRow.BMWORK_YEAR",
        a_arg.initialValue.searchData.BMWORK_YEAR
      );
      masterHookForm.setValue(
        "editRow.BMWORK_FUND",
        a_arg.initialValue.searchData.BMWORK_FUND
      );
      GET_DL_CODE(
        a_arg.initialValue.searchData.BMWORK_YEAR,
        a_arg.initialValue.searchData.BMWORK_FUND
      );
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
      <MM_Layout
        title={`收支預算明細新增(IFAS230F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={[]}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        events={events}
        setOpData={setOpData}
        setStatus={setStatus}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
        <MM_Layout.rightNavBtn>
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
        </MM_Layout.rightNavBtn>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MM_Layout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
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
          </div>
          <Controller
            control={masterHookForm.control}
            name="editRow.BMWORK_CODE"
            rules={{
              required: { value: true, message: "【科目】不可空白!" },
            }}
            render={({ field: { onChange, value } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-2 control-title">
                  <label className="control-label required-label">科目</label>
                </div>
                <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-7">
                  <DropDown
                    value={value}
                    setValue={onChange}
                    data={opData.DL_BMWORK_CODE}
                    onChange={() => {
                      GET_DL_USE();
                    }}
                    disabled={status == KsiEnum.status.browse}
                  />
                </div>
              </div>
            )}
          />
          <Controller
            control={masterHookForm.control}
            name="editRow.BMWORK_USE"
            rules={{
              required: { value: false, message: "【用途別科目】不可空白!" },
            }}
            render={({ field: { onChange, value } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-2 control-title">
                  <label className="control-label required-label">
                    用途別科目
                  </label>
                </div>
                <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-7">
                  <DropDown
                    value={value}
                    setValue={onChange}
                    data={opData.DL_BMWORK_USE}
                    // onChange={() => {
                    //   GET_DL_CODE(YEAR, FUND);
                    // }}
                    disabled={status == KsiEnum.status.browse}
                  />
                </div>
              </div>
            )}
          />
        </MM_Layout.panelMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MM_Layout.panelSearch></MM_Layout.panelSearch>
      </MM_Layout>
    </>
  );
};

export default Index;
