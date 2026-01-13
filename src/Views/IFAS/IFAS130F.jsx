/**
 * 程式名稱：批次列印設定
 * 系統代號：IFAS130F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useContext, useEffect } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import { useForm, Controller } from "react-hook-form";
import DropDown from "../../Component/DropDown";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { QuModalContext } from "../../Component/QuModal";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuOther } from "../../Common/Const";
import swal from "../../Common/SweetAlert";
import { nvl } from "../../Common/Function";

const Index = ({ isMultiSelect = false, isAutoSearch = false }) => {
  const progNo = "IFAS130F";
  const columnDefs = [];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [];
  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  const searchHookForm = useForm();
  const searchData = searchHookForm.getValues("searchData");
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});
  const [step, setStep] = useState(0);
  const events = {
    inited: (a_arg) => {
      console.log(a_arg.searchData);

      console.log(a_arg.opData.ACONTTINO[0]);

      masterHookForm.setValue(
        "searchData.ACONTTI_NO",
        a_arg.opData.ACONTTINO[0].KEY
      );
      console.log(masterHookForm.getValues("searchData.ACONTTI_NO"));
    },
    searching: () => {},
    searched: () => {},
    searched_error: () => {},
    /**
     * QuModal查詢子視窗顯示事件 quModaling --設定查詢子視窗屬性及預設參數
     * @param {Array} a_arg
     */
    QuModaling: (a_arg) => {
      console.log(a_arg.opData.ACONTTINO[0]);

      //設定查詢子視窗屬性及預設參數
      if (a_arg.sender == "sbtnCOMM_NO".toUpperCase()) {
        a_arg.oldRow["SYS_ID"] = searchData.SYS_ID;
      }

      masterHookForm.setValue("opData.APPYSET", []);
      GETACONTTI();
    },

    quModalInited: (a_arg) => {
      let Year = nvl(a_arg.oldRow["ACONTMI_YEAR"], "");

      if (Year) {
        masterHookForm.setValue("searchData.ACONTMI_YEAR", Year);
      } else {
        masterHookForm.setValue(
          "searchData.ACONTMI_YEAR",
          (new Date().getFullYear() - 1911).toString()
        );
      }
      masterHookForm.setValue(
        "searchData.ACONTMI_FUND",
        nvl(a_arg.oldRow["ACONTMI_FUND"], "")
      );
      masterHookForm.setValue(
        "searchData.ACONTMI_NO",
        nvl(a_arg.oldRow["ACONTMI_NO"], "")
      );
    },
    quModalCallbacking: (a_arg) => {
      a_arg.oldRow["APPYSET"] = searchData.APPYSET;
      if (searchData.RECNO) {
        a_arg.oldRow["RECNO"] = searchData.RECNO;
      }
    },
  };

  const { initialValue } = useContext(QuModalContext);

  if (initialValue) {
    masterHookForm.setValue(
      "searchData.ACONTMI_YEAR",
      initialValue.ACONTMI_YEAR
    );
    masterHookForm.setValue(
      "searchData.ACONTMI_FUND",
      initialValue.ACONTMI_FUND
    );
    masterHookForm.setValue("searchData.ACONTMI_NO", initialValue.ACONTMI_NO);
  }

  useEffect(() => {
    if (searchData != null) {
      console.log(searchData.ACONTMI_FUND);
      console.log(searchData.ACONTMI_YEAR);
      alert(2);
      GETACONTTI();
    }
  }, [searchData]);

  //批次目次(查詢)
  const GETACONTTI = () => {
    alert(1);
    let l_delta = newDeltaQuOther();
    l_delta.name = "GETACONTTI";
    l_delta.oldRow["ACONTMI_YEAR"] = initialValue.ACONTMI_YEAR;
    l_delta.oldRow["ACONTMI_FUND"] = initialValue.ACONTMI_FUND;
    l_delta.oldRow["ACONTMI_NO"] = initialValue.ACONTMI_NO;
    doQuOther(progNo, l_delta)
      .then((result) => {
        opData.ACONTTINO = result.GETACONTTI;

        if (opData.ACONTTINO.length > 0) {
          masterHookForm.setValue(
            "searchData.ACONTTI_NO",
            opData.ACONTTINO[0].ACONTTI_NO
          );
        } else {
          masterHookForm.setValue("searchData.ACONTTI_NO", "");
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //確定按鈕
  const doExecute = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "SETPARAMETERS";
    var parentSearchData = JSON.parse(JSON.stringify(initialValue));
    l_delta.oldRow["ACONTTI_PARAM_STR"] = parentSearchData.searchData;
    l_delta.oldRow["ACONTTI_PRGNO"] = initialValue.progNo;
    l_delta.oldRow["ACONTTI_PRGAREA"] = initialValue.progNo.substring(0, 5);
    l_delta.oldRow["ACONTMI_YEAR"] = masterHookForm.getValues(
      "searchData.ACONTMI_YEAR"
    );
    l_delta.oldRow["ACONTMI_FUND"] = masterHookForm.getValues(
      "searchData.ACONTMI_FUND"
    );
    l_delta.oldRow["ACONTMI_NO"] = masterHookForm.getValues(
      "searchData.ACONTMI_NO"
    );
    l_delta.oldRow["ACONTTI_NO"] = masterHookForm.getValues(
      "searchData.ACONTTI_NO"
    );
    doQuOther(progNo, l_delta).then((result) => {
      if (result.status == "successes") {
        swal.fire(result.message).then(function () {});

        //$event.stopPropagation();//防止執行row click
      }
    });
  };

  return (
    <>
      <Q_Layout
        title={`批次列印設定(IFAS130F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        events={events}
        setOpData={setOpData}
        setRowData={setRowData}
        setSelection={setSelection}
        hiddenDataTable={true}
      >
        <Q_Layout.rightNavBtn>
          {
            <>
              <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 btn-section">
                <button
                  className={`web-btn btn-main`}
                  onClick={() => doExecute()}
                >
                  <FontAwesomeIcon icon={faCheck} />
                  <span>確定</span>
                </button>
              </div>
            </>
          }
        </Q_Layout.rightNavBtn>
        <Q_Layout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.ACONTMI_YEAR"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title">
                    <label className="control-label">年度</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_YEAR}
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.ACONTMI_FUND"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title">
                    <label className="control-label">基金別</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_FUND}
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.ACONTMI_NO"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title">
                    <label className="control-label">報表種類</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.TYPE}
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.ACONTTI_NO"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title">
                    <label className="control-label required-label">
                      批次目次
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-4">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.ACONTTINO}
                    />
                  </div>
                </>
              )}
            />
          </div>
        </Q_Layout.panelMaster>
      </Q_Layout>
    </>
  );
};

export default Index;
