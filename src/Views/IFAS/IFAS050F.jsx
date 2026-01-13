/**
 * 程式名稱：可用預算數、累計數分配查詢
 * 系統代號：IFAS050F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useEffect } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { KsiEnum } from "../../Common/Config";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { nvl } from "../../Common/Function";

const Index = () => {
  //說明
  // 1. api路徑設定目前在 "src/Common/Const.js  調整BASEURL "
  // 2. 編輯頁 及 搜尋頁 是使用 react hook form  (https://react-hook-form.com/)
  //    用原生原件可以不用Controller 這部分可以自行查詢 react hook form 的使用方法
  // 3. 要操作 編輯 或 查詢欄位 使用  react hook form =>
  //    取資料 => getValues("editRow") 可以取到整個物件  ,  設定資料 =>  setValue("searchData") or reset() 可以reset formstate (詳細請參考官方文件)
  // 4. btnTypes 因為之前定義在MVC index Action 所以目前先自己傳入 數字比照後端 NavBtn Enum
  // 5. 有些元件因配合 國興前端的操作 及 後端API 資料屬性 所以程式有做些微調整
  //(必要)  1. axios 會使用 (/api/api${progNo}/init)  程式代碼 傳入Mlayout元件
  const progNo = "IFAS050F";
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  const btnTypes = [];
  //(必要)  4. panelMaster hookform 傳入Mlayout元件
  const masterHookForm = useForm();
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();
  // (選) 目前opData (object) 傳入Q_Layout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status (KsiEnum.status)   set方法必須傳入Q_Layout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData (目前這頁的grid陣列資料 不共享Mlayout裡的rowdata)  set方法必須傳入Q_Layout setRowData props
  const [rowData, setRowData] = useState([]);
  // (選) 目前選中的RowData (該筆資料object 不共享Mlayout裡的selection)  set方法必須傳入Q_Layout setSelection props
  const [selection, setSelection] = useState({});

  // (選) 廣播事件
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.getValues("searchData");
  const displayRow = useForm();
  // const [YEAR, setYEAR] = useState("");
  // const [FUND, setFUND] = useState("");
  // const [M_CODE, setM_CODE] = useState("");
  // const [USE_NO, setUSE_NO] = useState("");
  // const [FVCHMI_DATE, setFVCHMI_DATE] = useState("");
  // const [DMBGEST_BAMT1, setDMBGEST_BAMT1] = useState("");
  // const [DMBGEST_BAMT2, setDMBGEST_BAMT2] = useState("");
  // const [DMBGEST_BAMT3, setDMBGEST_BAMT3] = useState("");
  // const [DMBGEST_BAMT4, setDMBGEST_BAMT4] = useState("");
  // const [DMBGEST_BAMT5, setDMBGEST_BAMT5] = useState("");
  // const [DMBGEST_BAMT6, setDMBGEST_BAMT6] = useState("");
  // const [DMBGEST_BAMT7, setDMBGEST_BAMT7] = useState("");
  // const [DMBGEST_BAMT8, setDMBGEST_BAMT8] = useState("");
  // const [DMBGEST_BAMT9, setDMBGEST_BAMT9] = useState("");
  // const [DMBGEST_BAMT10, setDMBGEST_BAMT10] = useState("");
  // const [DMBGEST_BAMT11, setDMBGEST_BAMT11] = useState("");
  // const [DMBGEST_BAMT12, setDMBGEST_BAMT12] = useState("");
  // const [BUDG, setBUDG] = useState("");
  // const [AMT_V, setAMT_V] = useState("");
  // const [BAL_AMT, setBAL_AMT] = useState("");
  const columnDefs = [];

  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      console.log(a_arg);
    },
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: (a_arg) => {},
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      console.log(a_arg);
      if (a_arg.masterData.length === 0) {
        swal.fire({
          title: "輸入範圍內查不到相符合資料，請查明後繼續",
          text: "",
          icon: "",
        });
      }
    },
    searched_error: () => {},
    inserted: () => {},
    posting: () => {},
    posted: () => {},
    posted_error: (a_arg) => {
      //如果錯誤訊息包含主鍵值不可重覆,則修正訊息
      if (a_arg.msg.indexOf("主鍵值不可重覆") != -1) {
        a_arg.msg = a_arg.msg.replace(
          "主鍵值不可重覆",
          "資料重複，請檢查後再存檔"
        );
      }
      if (a_arg.msg.indexOf("字串或二進位資料會被截斷") != -1) {
        a_arg.msg = "資料格式錯誤，請檢查！";
      }
    },
    deleting: (a_arg) => {
      a_arg.message = "";
      a_arg.async = true;
      swal
        .fire({
          title: "您確定要刪除此筆資料嗎？",
          text: "",
          type: "info",
          showCancelButton: true,
          confirmButtonText: "確定",
          cancelButtonText: "取消",
        })
        .then(function (result) {
          if (result.isConfirmed) {
            a_arg.defer.resolve();
          }
        });
    },
    quModalInited: (a_arg) => {
      searchHookForm.setValue("displayRow.YEAR", nvl(a_arg.oldRow["YEAR"], ""));
      searchHookForm.setValue("displayRow.FUND", nvl(a_arg.oldRow["FUND"], ""));
      searchHookForm.setValue(
        "displayRow.M_CODE",
        nvl(a_arg.oldRow["M_CODE"], "")
      );
      searchHookForm.setValue(
        "displayRow.USE_NO",
        nvl(a_arg.oldRow["USE_NO"], "")
      );
      searchHookForm.setValue(
        "displayRow.FVCHMI_DATE",
        nvl(a_arg.oldRow["FVCHMI_DATE"], "")
      );
      GET_DATA();
    },
  };

  const GET_DATA = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DATA"; //指定那一個查詢
    l_delta.oldRow["YEAR"] = searchHookForm.getValues("displayRow.YEAR");
    l_delta.oldRow["FUND"] = searchHookForm.getValues("displayRow.FUND");
    l_delta.oldRow["M_CODE"] = searchHookForm.getValues("displayRow.M_CODE");
    l_delta.oldRow["USE_NO"] = searchHookForm.getValues("displayRow.USE_NO");
    l_delta.oldRow["FVCHMI_DATE"] = searchHookForm.getValues(
      "displayRow.FVCHMI_DATE"
    );
    doQuOther(progNo, l_delta).then((result) => {
      if (result.MARK == "Y") {
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT1",
          result.DMBGEST_BAMT1
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT2",
          result.DMBGEST_BAMT2
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT3",
          result.DMBGEST_BAMT3
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT4",
          result.DMBGEST_BAMT4
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT5",
          result.DMBGEST_BAMT5
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT6",
          result.DMBGEST_BAMT6
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT7",
          result.DMBGEST_BAMT7
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT8",
          result.DMBGEST_BAMT8
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT9",
          result.DMBGEST_BAMT9
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT10",
          result.DMBGEST_BAMT10
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT11",
          result.DMBGEST_BAMT11
        );
        searchHookForm.setValue(
          "displayRow.DMBGEST_BAMT12",
          result.DMBGEST_BAMT12
        );
        searchHookForm.setValue("displayRow.AMT_V", result.AMT_V);
        searchHookForm.setValue("displayRow.BUDG", result.BUDG);
        searchHookForm.setValue(
          "displayRow.BAL_AMT",
          parseInt(result.BUDG) - parseInt(result.AMT_V)
        );
      }
    });
  };
  return (
    <>
      <Q_Layout
        title={`可用預算數、累計數分配查詢(IFAS050F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        events={events}
        setOpData={setOpData}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <Q_Layout.panelMaster>
          <div
            className="panel panel-info "
            style={{ border: "1px solid #91bbe5" }}
          >
            <div className="panel-heading ">
              <div className="row " style={{ height: "38px" }}></div>
            </div>
            <div className="panel-body bg-white py-1">
              <form name="searchForm" className="form-horizontal" role="form">
                <div className="form-group">
                  <div className="col-sm-12">
                    <div className="panel panel-default box">
                      <div
                        className="panel-body p-2"
                        style={{
                          margin: "10px",
                          border: "1px solid #678a74",
                        }}
                      >
                        <table
                          className="table table-bordered table-striped"
                          style={{ margin: "auto", tableLayout: "fixed" }}
                        >
                          <thead>
                            <tr>
                              <th
                                className="name col-sm-2"
                                style={{
                                  border: "1px solid #ddd",
                                  lineHeight: "32px",
                                }}
                              >
                                1月
                              </th>
                              <th
                                className="name col-sm-2"
                                style={{ border: "1px solid #ddd" }}
                              >
                                2月
                              </th>
                              <th
                                className="name col-sm-2"
                                style={{ border: "1px solid #ddd" }}
                              >
                                3月
                              </th>
                              <th
                                className="name col-sm-2"
                                style={{ border: "1px solid #ddd" }}
                              >
                                4月
                              </th>
                              <th
                                className="name col-sm-2"
                                style={{ border: "1px solid #ddd" }}
                              >
                                5月
                              </th>
                              <th
                                className="name col-sm-2"
                                style={{ border: "1px solid #ddd" }}
                              >
                                6月
                              </th>
                            </tr>
                          </thead>
                          <tbody style={{ border: "1px solid #ddd" }}>
                            <tr>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT1"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT2"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT3"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT4"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT5"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT6"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                        <table
                          className="table table-bordered table-striped"
                          style={{ margin: "auto", tableLayout: "fixed" }}
                        >
                          <thead>
                            <tr>
                              <th
                                className="name col-sm-2"
                                style={{
                                  border: "1px solid #ddd",
                                  lineHeight: "32px",
                                }}
                              >
                                7月
                              </th>
                              <th
                                className="name col-sm-2"
                                style={{ border: "1px solid #ddd" }}
                              >
                                8月
                              </th>
                              <th
                                className="name col-sm-2"
                                style={{ border: "1px solid #ddd" }}
                              >
                                9月
                              </th>
                              <th
                                className="name col-sm-2"
                                style={{ border: "1px solid #ddd" }}
                              >
                                10月
                              </th>
                              <th
                                className="name col-sm-2"
                                style={{ border: "1px solid #ddd" }}
                              >
                                11月
                              </th>
                              <th
                                className="name col-sm-2"
                                style={{ border: "1px solid #ddd" }}
                              >
                                12月
                              </th>
                            </tr>
                          </thead>
                          <tbody style={{ border: "1px solid #ddd" }}>
                            <tr>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT7"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT8"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT9"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT10"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT11"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                              <td style={{ border: "1px solid #ddd" }}>
                                <div style={{ width: "100%", padding: "2px" }}>
                                  <Controller
                                    control={searchHookForm.control}
                                    name="displayRow.DMBGEST_BAMT12"
                                    render={({
                                      field: { onChange, value },
                                    }) => (
                                      <Input
                                        value={value ?? ""}
                                        setValue={onChange}
                                        type="number"
                                        disabled
                                        isThousandedNumber
                                      />
                                    )}
                                  />
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <div className="form-group grid grid-cols-6 px-5 pb-10">
                        <div
                          className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title "
                          style={{ textAlign: "center" }}
                        >
                          <label className="control-label ">
                            本年度可用預算數
                          </label>
                        </div>
                        <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-1 px-1">
                          <Controller
                            control={searchHookForm.control}
                            name="displayRow.BUDG"
                            render={({ field: { onChange, value } }) => (
                              <Input
                                value={value ?? ""}
                                setValue={onChange}
                                type="number"
                                disabled
                                isThousandedNumber
                              />
                            )}
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                          <label className="control-label text-center">
                            實際數
                          </label>
                        </div>
                        <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-1 px-1">
                          <Controller
                            control={searchHookForm.control}
                            name="displayRow.AMT_V"
                            render={({ field: { onChange, value } }) => (
                              <Input
                                value={value ?? ""}
                                setValue={onChange}
                                type="number"
                                disabled
                                isThousandedNumber
                              />
                            )}
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                          <label className="control-label text-center">
                            未實現數
                          </label>
                        </div>
                        <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-1 px-1">
                          <Controller
                            control={searchHookForm.control}
                            name="displayRow.BAL_AMT"
                            render={({ field: { onChange, value } }) => (
                              <Input
                                value={value ?? ""}
                                setValue={onChange}
                                type="number"
                                disabled
                                isThousandedNumber
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </Q_Layout.panelMaster>
      </Q_Layout>
    </>
  );
};

export default Index;
