/**
 * 程式名稱：沖帳資料檢視
 * 系統代號：IFAS040F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useContext, useState } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown";
import { nvl } from "../../Common/Function";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { QuModalContext } from "../../Component/QuModal";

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
  const progNo = "IFAS040F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "ERECT_NM",
      width: "60px",
      header: "立沖帳",
    },
    {
      field: "FTICTI_YEAR1",
      width: "50px",
      header: "年度",
    },
    {
      field: "FTICTI_DATE1",
      width: "120px",
      header: "傳票日期",
      type: "date",
    },
    {
      field: "FTICTI_VCHRNOS",
      width: "160px",
      header: "傳票號碼",
    },
    {
      field: "FTICTI_SEQ1",
      width: "30px",
      header: "項",
    },
    {
      field: "AMACCOUNT_NAME",
      width: "150px",
      header: "科目代號",
    },
    {
      field: "FTICTI_AMT_DC",
      width: "100px",
      header: "未沖帳金額",
      type: "money",
    },
    {
      field: "FTICTI_MEMO",
      width: "300px",
      header: "摘要",
    },
    {
      field: "FTICTI_DATE9",
      width: "100px",
      header: "預計清理日",
      type: "date",
    },
    {
      field: "FTICTI_AMT",
      width: "100px",
      header: "月清理金額",
      type: "money",
    },
  ];
  //「種類」下拉內容
  const items1 = [];
  items1.push({
    DESC: "1.收入傳票",
    KEY: "1",
    icon: null,
  });
  items1.push({
    DESC: "2.支出傳票",
    KEY: "2",
    icon: null,
  });
  items1.push({
    DESC: "3.轉帳傳票",
    KEY: "3",
    icon: null,
  });
  items1.push({
    DESC: "4.現金傳票",
    KEY: "4",
    icon: null,
  });
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  const btnTypes = [];
  //(必要)  4. panelMaster hookform 傳入Mlayout元件
  const masterHookForm = useForm();
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();
  // (選) 目前opData (object) 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status (KsiEnum.status)   set方法必須傳入MLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData (目前這頁的grid陣列資料 不共享Mlayout裡的rowdata)  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (選) 目前選中的RowData (該筆資料object 不共享Mlayout裡的selection)  set方法必須傳入MLayout setSelection props
  const [selection, setSelection] = useState({});
  // (選) 廣播事件
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");
  const { setShow } = useContext(QuModalContext) || {};

  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {},
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: () => {},
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        searchHookForm.setValue("displayRow.FTICTI_BAL_AMT", 0);
      } else {
        // 获取当前值并确保是数值类型
        let currentBalance =
          parseFloat(searchHookForm.getValues("displayRow.FTICTI_BAL_AMT")) ||
          0;

        // 累加 masterData 中的金额
        a_arg.masterData.forEach(function (a_row) {
          currentBalance += parseFloat(a_row["FTICTI_AMT_DC"]) || 0;
        });

        // 更新表单中的值
        searchHookForm.setValue("displayRow.FTICTI_BAL_AMT", currentBalance);
      }
    },
    searched_error: () => {},
    inserted: () => {},
    posting: (a_arg) => {
      var MSG = "";
      if (MSG != "") {
        swal.fire(MSG, "", "warning");
        a_arg.cancel = true;
        a_arg.isShowMessage = false;
        return;
      }
      if (a_arg.status == KsiEnum.status.insert) {
        //  $window.alert('來自新增 ');
      } else if (a_arg.status == KsiEnum.status.edit) {
        // $window.alert('來自修改 ');
      }
    },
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
    deleting: () => {},
    //禁用雙點擊事件
    editing: (a_arg) => {
      a_arg.cancel = true;
    },
    quModalInited: (a_arg) => {
      searchHookForm.setValue("displayRow.FTICTI_BAL_AMT", 0);
      searchHookForm.setValue(
        "displayRow.S_FTICTI_YEAR",
        nvl(a_arg.oldRow["YEAR"], "")
      );
      searchHookForm.setValue(
        "displayRow.S_FTICTI_FUND",
        nvl(a_arg.oldRow["FUND"], "")
      );
      searchHookForm.setValue(
        "displayRow.S_FTICTI_MCODE",
        nvl(a_arg.oldRow["MCODE"], "")
      );
      searchHookForm.setValue(
        "displayRow.S_FTICTI_DATE",
        nvl(a_arg.oldRow["DATE"], "")
      );
      searchHookForm.setValue(
        "displayRow.S_FTICTI_VCH_KIND",
        nvl(a_arg.oldRow["VCH_KIND"], "")
      );
      searchHookForm.setValue(
        "displayRow.S_FTICTI_VCHRNO",
        nvl(a_arg.oldRow["VCHRNO"], "")
      );
      searchHookForm.setValue(
        "displayRow.S_FTICTI_SEQ1",
        nvl(a_arg.oldRow["SEQ1"], "")
      );
      //先依據資料去找立帳的key,在以立帳的key去查詢相關資料
      GET_DATA();
    },
  };

  const GET_DATA = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DATA"; //指定那一個查詢
    l_delta.oldRow["YEAR"] = searchHookForm.getValues(
      "displayRow.S_FTICTI_YEAR"
    );
    l_delta.oldRow["FUND"] = searchHookForm.getValues(
      "displayRow.S_FTICTI_FUND"
    );
    l_delta.oldRow["MCODE"] = searchHookForm.getValues(
      "displayRow.S_FTICTI_MCODE"
    );
    l_delta.oldRow["DATE"] = searchHookForm.getValues(
      "displayRow.S_FTICTI_DATE"
    );
    l_delta.oldRow["VCH_KIND"] = searchHookForm.getValues(
      "displayRow.S_FTICTI_VCH_KIND"
    );
    l_delta.oldRow["VCHRNO"] = searchHookForm.getValues(
      "displayRow.S_FTICTI_VCHRNO"
    );
    l_delta.oldRow["SEQ1"] = searchHookForm.getValues(
      "displayRow.S_FTICTI_SEQ1"
    );
    doQuOther(progNo, l_delta).then((result) => {
      if (result.MK == "Y") {
        searchHookForm.setValue(
          "searchData.FTICTI_YEAR",
          nvl(result.FTICTI_YEAR, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_FUND",
          nvl(result.FTICTI_FUND, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_MCODE",
          nvl(result.FTICTI_MCODE, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_DATE",
          nvl(result.FTICTI_DATE, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_VCH_KIND",
          nvl(result.FTICTI_VCH_KIND, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_VCHRNO",
          nvl(result.FTICTI_VCHRNO, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_SEQ",
          nvl(result.FTICTI_SEQ, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_MCODE_NM",
          nvl(result.FTICTI_MCODE_NM, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_RELATE_NM",
          nvl(result.FTICTI_RELATE_NM, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_DATE9",
          nvl(result.FTICTI_DATE9, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_AMT",
          nvl(result.FTICTI_AMT, "")
        );
        searchHookForm.setValue(
          "searchData.FTICTI_MEMO",
          nvl(result.FTICTI_MEMO, "")
        );
      } else {
        searchHookForm.setValue("searchData.FTICTI_YEAR", "999"); //直接變成查不到資料
        searchHookForm.setValue("searchData.FTICTI_FUND", "");
        searchHookForm.setValue("searchData.FTICTI_MCODE", "");
        searchHookForm.setValue("searchData.FTICTI_DATE", "");
        searchHookForm.setValue("searchData.FTICTI_VCH_KIND", "");
        searchHookForm.setValue("searchData.FTICTI_VCHRNO", "");
        searchHookForm.setValue("searchData.FTICTI_SEQ", "");
        searchHookForm.setValue("searchData.FTICTI_MCODE_NM", "");
        searchHookForm.setValue("searchData.FTICTI_RELATE_NM", "");
        searchHookForm.setValue("searchData.FTICTI_DATE9", "");
        searchHookForm.setValue("searchData.FTICTI_AMT", "");
        searchHookForm.setValue("searchData.FTICTI_MEMO", "");
      }
      events.doSearch();
    });
  };
  return (
    <>
      <MLayout
        title={`沖帳資料檢視(IFAS040F)`}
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
        <MLayout.rightNavBtn>
          <div
            className={
              "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title pr-1"
            }
          >
            <button
              className={"web-btn btn-main"}
              onClick={() => setShow(false)}
            >
              <FontAwesomeIcon icon={faXmark} />
              <span>離開</span>
            </button>
          </div>
        </MLayout.rightNavBtn>
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MLayout.panelGridMaster>
          <div className="pb-1">
            <div className="grid grid-cols-12 ">
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2 control-title">
                <label className="control-label">會計年度</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-1">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.FTICTI_YEAR"
                  render={({ field: { onChange, value } }) => (
                    <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-6">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled
                      />
                    </div>
                  )}
                />
              </div>
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 control-title">
                <label className="control-label">傳票日期</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-2">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.FTICTI_DATE"
                  render={({ field: { onChange, value } }) => (
                    <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-6">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled
                      />
                    </div>
                  )}
                />
              </div>
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 control-title">
                <label className="control-label">傳票類別</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-2">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.FTICTI_VCH_KIND"
                  rules={{
                    required: { value: false },
                  }}
                  render={({ field: { onChange, value } }) => (
                    <>
                      <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-8 xl:col-span-6">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items1}
                          disabled
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 control-title">
                <label className="control-label">傳票號碼</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-2">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.FTICTI_VCHRNO"
                  render={({ field: { onChange, value } }) => (
                    <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-6">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled
                      />
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
          <div className="pb-1">
            <div className="grid grid-cols-12">
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2 control-title">
                <label className="control-label">項</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-1">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.FTICTI_SEQ"
                  render={({ field: { onChange, value } }) => (
                    <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-6">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled
                      />
                    </div>
                  )}
                />
              </div>
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 control-title">
                <label className="control-label">科目代號</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-5">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.FTICTI_MCODE_NM"
                  render={({ field: { onChange, value } }) => (
                    <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-6">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled
                      />
                    </div>
                  )}
                />
              </div>
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 control-title">
                <label className="control-label">相關帳戶</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-2">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.FTICTI_RELATE_NM"
                  render={({ field: { onChange, value } }) => (
                    <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-6">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled
                      />
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
          <div className="pb-1">
            <div className="grid grid-cols-12">
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2 control-title">
                <label className="control-label">預計清理日</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-2">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.FTICTI_DATE9"
                  render={({ field: { onChange, value } }) => (
                    <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-6">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled
                      />
                    </div>
                  )}
                />
              </div>
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2 control-title">
                <label className="control-label">月清理金額</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-2">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.FTICTI_AMT"
                  render={({ field: { onChange, value } }) => (
                    <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-6">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="number"
                        disabled
                        isThousandedNumber
                      />
                    </div>
                  )}
                />
              </div>
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2 control-title">
                <label className="control-label">未沖帳金額</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-2">
                <Controller
                  control={searchHookForm.control}
                  name="displayRow.FTICTI_BAL_AMT"
                  render={({ field: { onChange, value } }) => (
                    <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-6">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="number"
                        disabled
                        isThousandedNumber
                      />
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
          <div>
            <div className="grid grid-cols-12">
              <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                <label className="control-label">摘要</label>
              </div>
              <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-10 pb-2">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.FTICTI_MEMO"
                  render={({ field: { onChange, value } }) => (
                    <textarea
                      value={value ?? ""}
                      onChange={onChange}
                      style={{
                        height: "50px",
                        border: "1px solid #999",
                        borderRadius: "5px",
                        resize: "both",
                        backgroundColor: "rgb(221 221 221)",
                        padding: "5px", // 增加內邊距
                      }}
                      className="w-full md:w-full"
                      type="text"
                      disabled
                    />
                  )}
                />
              </div>
            </div>
          </div>
        </MLayout.panelGridMaster>
      </MLayout>
    </>
  );
};

export default Index;
