/**
 * 程式名稱：收款(應收票據)聯單查詢
 * 系統代號：IFAS150F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { doQuOther } from "../../Common/Const";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons/faSearch";
import { faCheck } from "@fortawesome/free-solid-svg-icons/faCheck";
import { Checkbox } from "../../Component/Checkbox";
import { newDeltaQuOther } from "../../assets/js/common";
const Index = ({ isMultiSelect = false, isAutoSearch = false }) => {
  //說明
  // 1. api路徑設定目前在 "src/Common/Const.js  調整BASEURL "
  // 2. 編輯頁 及 搜尋頁 是使用 react hook form  (https://react-hook-form.com/)
  //    用原生原件可以不用Controller 這部分可以自行查詢 react hook form 的使用方法
  // 3. 要操作 編輯 或 查詢欄位 使用  react hook form =>
  //    取資料 => getValues("editRow") 可以取到整個物件  ,  設定資料 =>  setValue("searchData") or reset() 可以reset formstate (詳細請參考官方文件)
  // 4. btnTypes 因為之前定義在MVC index Action 所以目前先自己傳入 數字比照後端 NavBtn Enum
  // 5. 有些元件因配合 國興前端的操作 及 後端API 資料屬性 所以程式有做些微調整
  //(必要)  1. axios 會使用 (/api/api${progNo}/init)  程式代碼 傳入Mlayout元件
  const progNo = "IFAS150F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "chk",
      width: "50px",
      header: "選擇",
      itemTemplate: (rawData, rowIdx) => {
        return (
          <Controller
            control={masterBatchHookForm.control}
            key={masterBatchEditRowsHook.fields[rowIdx]?.id}
            name={`editRows[${rowIdx}].chk`}
            render={({ field }) => (
              <div className="flex flex-wrap">
                <div className="w-full md:w-full">
                  <Checkbox
                    value={field.value}
                    selectedValue={field.value}
                    trueValue="Y"
                    falseValue="N"
                    onChange={field.onChange}
                  />
                </div>
              </div>
            )}
          />
        );
      },
    },
    {
      field: "IT_CMDT",
      width: "100px",
      header: "收款日期",
    },
    {
      field: "IT_CMKIND_NA",
      width: "95px",
      header: "收款方式",
    },
    {
      field: "IT_CDKIND_NA",
      width: "95px",
      header: "款別",
    },
    {
      field: "COM_STCODE",
      width: "90px",
      header: "合約科別",
    },
    {
      field: "IT_CMNO",
      width: "180px",
      header: "收款(票)單號",
    },
    {
      field: "CS_NAME",
      width: "200px",
      header: "廠商（客戶)",
    },
    {
      field: "IT_SCDATE",
      width: "150px",
      header: "合約日期(起迄)",
    },
    {
      field: "IT_AMT",
      width: "100px",
      header: "金額",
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
  const displayRow = useForm();
  const [CHK_NM, setCHK_NM] = useState("");

  // (選) 廣播事件
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");
  //(開啟批次儲存時必要)
  const masterBatchHookForm = useForm();
  const masterBatchEditRowsHook = useFieldArray({
    control: masterBatchHookForm.control,
    name: "editRows",
  });
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      setCHK_NM("全選");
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
      if (a_arg.masterData.length === 0) {
        swal.fire({
          title: "輸入範圍內查不到相符合資料，請查明後繼續",
          text: "",
          icon: "",
        });
      } else {
        setCHK_NM("全選");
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
        .then(function () {
          Promise.resolve(a_arg.defer);
        });
    },
    //禁用雙點擊事件
    editing: (a_arg) => {
      a_arg.cancel = true;
    },
    quModalInited: (a_arg) => {
      searchHookForm.setValue("searchData.YEAR", a_arg.oldRow["YEAR"]);
      searchHookForm.setValue("searchData.FUND", a_arg.oldRow["FUND"]);
      searchHookForm.setValue("searchData.DATE", a_arg.oldRow["DATE"]);
      GET_QL_FUND();
      events.doSearch();
    },
    /**
     * QuModal查詢子視窗回傳資料事件 quModalCallbacked
     * @param {Array} a_arg
     */ quModalCallbacked: () => {},
    /**
     * QuModal查詢子視窗回傳資料前事件 quModalCallbacking
     * 檢查欲回傳之資料、或加入額外欲回傳的資料、或將回傳的資料加工
     * @param {Array} a_arg
     */
    quModalCallbacking: () => {},
  };

  //列印欄位 年度基金別連動
  const GET_QL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND"; //指定那一個查詢
    l_delta.oldRow["YEAR"] = searchHookForm.getValues("searchData.YEAR");
    doQuOther(progNo, l_delta)
      .then((response) => {
        searchHookForm.setValue("opData.QL_FUND", response.GET_FUND);
        //判斷下拉是否有資料、原選取值是否還可選
        if (
          opData.QL_FUND.length != "" &&
          opData.QL_FUND.filter((item) => item.KEY === searchData.FUND)
        ) {
          //預設帶入第一筆
          searchHookForm.setValue("searchData.FUND", opData.QL_FUND[0].KEY);
        } else if (searchHookForm.getValues("searchData.FUND") == null) {
          searchHookForm.setValue("searchData.FUND", opData.QL_FUND[0].KEY);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //全選按鈕
  const allchk = () => {
    const newChkValue = CHK_NM === "全選" ? "Y" : "N";
    const newCHK_NM = CHK_NM === "全選" ? "全不選" : "全選";
    setCHK_NM(newCHK_NM);
    // 更新 rowData 的每一项
    const updatedData = rowData.map((row, index) => ({
      ...row,
      chk: newChkValue,
    }));
    setRowData(updatedData);
    // 更新 masterBatchHookForm 中的每一项
    updatedData.forEach((_, index) => {
      masterBatchHookForm.setValue(`editRows[${index}].chk`, newChkValue);
    });
  };

  //確定btn 將資料帶回
  const doCopyData = () => {
    let a_row = {};
    //[收款(票)單號,廠商（客戶）,合約日期(起迄)]=>摘要內容：收款（票）單號-年字號、廠商（客戶）名稱、合約日期起迄
    //[金額]=>金額 ,現金流量項目
    //[收款方式, 款別, 合約科別]=> 借貸別、會計科目
    let IT_CMNO = "",
      CS_NAME = "",
      IT_SCDATE = "",
      IT_AMT = "",
      AMSET_CASH = "",
      AMSET_CASH_NA = "",
      IT_CMKIND = "",
      IT_CDKIND = "",
      COM_STCODE = "",
      CODE = "",
      CODENA = "",
      ERECT_NM = "";
    for (let i = 0; i < rowData.length; i++) {
      if (rowData[i].chk == "Y") {
        IT_CMNO += rowData[i].IT_CMNO + ",";
        CS_NAME += rowData[i].CS_NAME + ",";
        IT_SCDATE += rowData[i].IT_SCDATE + ",";
        IT_AMT += rowData[i].IT_AMT + ",";
        IT_CMKIND += rowData[i].IT_CMKIND + ",";
        IT_CDKIND += rowData[i].IT_CDKIND + ",";
        COM_STCODE += rowData[i].COM_STCODE + ",";
        CODE += rowData[i].PARA_CHR1 + ",";
        CODENA += rowData[i].PARA_CHR2 + ",";
        AMSET_CASH += rowData[i].AMSET_CASH + ",";
        AMSET_CASH_NA += rowData[i].AMSET_CASH_NA + ",";
        ERECT_NM += rowData[i].ERECT_NM + ",";
      }
    }
    a_row["IT_CMNO"] = IT_CMNO;
    a_row["CS_NAME"] = CS_NAME;
    a_row["IT_SCDATE"] = IT_SCDATE;
    a_row["IT_AMT"] = IT_AMT;
    a_row["IT_CMKIND"] = IT_CMKIND;
    a_row["IT_CDKIND"] = IT_CDKIND;
    a_row["COM_STCODE"] = COM_STCODE;
    a_row["CODE"] = CODE;
    a_row["CODENA"] = CODENA;
    a_row["AMSET_CASH"] = AMSET_CASH;
    a_row["AMSET_CASH_NA"] = AMSET_CASH_NA;
    a_row["ERECT_NM"] = ERECT_NM;
    // doGetRow_dblClick(a_row);
  };

  return (
    <>
      <MLayout
        title={`收款(應收票據)聯單查詢(IFAS150F)`}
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
        <MLayout.rightNavBtn>
          {
            <>
              <div
                className={
                  "btn-section w-1/4 sm:w-1/4 md:w-1/5 lg:w-1/6 xl:w-1/12"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => events.doSearch()}
                >
                  <FontAwesomeIcon icon={faSearch} />
                  <span>查詢</span>
                </button>
              </div>
              <div
                className={
                  "btn-section w-1/4 sm:w-1/4 md:w-1/5 lg:w-1/6 xl:w-1/12"
                }
              >
                <button className={"web-btn btn-main"} onClick={() => allchk()}>
                  <span>{CHK_NM}</span>
                </button>
              </div>
              <div
                className={
                  "btn-section w-1/4 sm:w-1/4 md:w-1/5 lg:w-1/6 xl:w-1/12"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => doCopyData()}
                >
                  <span>確定</span>
                </button>
              </div>
            </>
          }
        </MLayout.rightNavBtn>
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">年月</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2">
              <Controller
                control={searchHookForm.control}
                name="searchData.DATE"
                render={({ field: { onChange, value } }) => (
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-2 xl:col-span-2">
                    <Input value={value} setValue={onChange} type="text" />
                  </div>
                )}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">基金別</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-5">
              <Controller
                control={searchHookForm.control}
                name="searchData.FUND"
                rules={{
                  required: { value: true },
                }}
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-8 xl:col-span-6">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.QL_FUND}
                        disabled
                      />
                    </div>
                  </>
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
