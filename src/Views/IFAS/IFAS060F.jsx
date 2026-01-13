/**
 * 程式名稱：沖帳資料檢視
 * 系統代號：IFAS060F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useContext } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import { Checkbox } from "../../Component/Checkbox";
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
  const progNo = "IFAS060F";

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
      width: "100px",
      header: "傳票日期",
      type: "date",
    },
    {
      field: "FTICTI_VCHRNOS",
      width: "120px",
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
  const searchData = searchHookForm.getValues("searchData");
  const { setShow } = useContext(QuModalContext) || {};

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
    searching: () => {},
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      console.log(a_arg.masterData);
      if (a_arg.masterData.length == 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        searchHookForm.setValue("displayRow.FTICTI_BAL_AMT", 0);
      } else {
        a_arg.masterData.forEach((a_row) => {
          a_row["AMACCOUNT_NAME"] = searchHookForm.getValues(
            "displayRow.FTICTI_MCODE_NM"
          );
        });
        GET_BAL_AMT(); //取得餘額,無法透過masterData迴圈去加總,因為只有500筆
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
    },
    posted_error: (a_arg) => {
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
    //禁用雙點擊事件
    editing: (a_arg) => {
      a_arg.cancel = true;
    },
    deleting: () => {},
    /**
     * QuModal查詢子視窗顯示事件 quModaling --設定查詢子視窗屬性及預設參數
     * @param {Array} a_arg
     */
    QuModaling: () => {},
    quModalInited: (a_arg) => {
      searchHookForm.setValue("displayRow.FTICTI_BAL_AMT", 0);
      // 设置 FUND
      searchHookForm.setValue(
        "searchData.FTICTI_FUND",
        nvl(a_arg.oldRow["FUND"], "")
      );
      searchHookForm.setValue(
        "searchData.FTICTI_MCODE",
        nvl(a_arg.oldRow["MCODE"], "")
      );

      searchHookForm.setValue(
        "searchData.FTICTI_RELATE",
        nvl(a_arg.oldRow["RELATE"], "")
      );

      // 设置 MCODE_NM
      searchHookForm.setValue(
        "displayRow.FTICTI_MCODE_NM",
        nvl(a_arg.oldRow["MCODE_NM"], "")
      );

      // 设置 RELATE_NM
      searchHookForm.setValue(
        "displayRow.FTICTI_RELATE_NM",
        nvl(a_arg.oldRow["RELATE_NM"], "")
      );
      searchHookForm.setValue("searchData.Q_TYPE", "Y");
      searchHookForm.trigger("searchData");
      events.doSearch();
    },
  };

  //取得查詢未沖帳餘額
  const GET_BAL_AMT = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_BAL_AMT"; //指定那一個查詢
    l_delta.oldRow["FTICTI_FUND"] = searchHookForm.getValues(
      "searchData.FTICTI_FUND"
    );
    l_delta.oldRow["FTICTI_MCODE"] = searchHookForm.getValues(
      "searchData.FTICTI_MCODE"
    );
    l_delta.oldRow["FTICTI_RELATE"] = searchHookForm.getValues(
      "searchData.FTICTI_RELATE"
    );
    doQuOther(progNo, l_delta).then((result) => {
      searchHookForm.setValue(
        "displayRow.FTICTI_BAL_AMT",
        result.FTICTI_BAL_AMT
      );
    });
  };

  return (
    <>
      <MLayout
        title={`沖帳資料檢視(IFAS060F)`}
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
          <div className="grid grid-cols-12">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-6">
              <Controller
                control={searchHookForm.control}
                name="searchData.Q_TYPE"
                render={({ field: { onChange, value } }) => (
                  <Checkbox
                    text="只顯示未沖帳金額尚未全數沖銷的傳票記錄"
                    trueValue={"N"}
                    falseValue={"Y"}
                    onChange={(newValue) => {
                      onChange(newValue);
                      events.doSearch();
                    }}
                    selectedValue={value}
                  />
                )}
              />
            </div>
            <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 control-title mb-1">
              <label className="control-label">相關帳戶</label>
            </div>
            <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4">
              <Controller
                control={searchHookForm.control}
                name="displayRow.FTICTI_RELATE_NM"
                render={({ field: { onChange, value } }) => (
                  <Input
                    value={value ?? ""}
                    setValue={onChange}
                    type="text"
                    disabled
                  />
                )}
              />
            </div>
          </div>
          <div className="grid grid-cols-12">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title mb-1">
              <label className="control-label">科目代號</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-5">
              <Controller
                control={searchHookForm.control}
                name="displayRow.FTICTI_MCODE_NM"
                render={({ field: { onChange, value } }) => (
                  <Input
                    value={value ?? ""}
                    setValue={onChange}
                    type="text"
                    disabled
                  />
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
        </MLayout.panelGridMaster>
      </MLayout>
    </>
  );
};

export default Index;
