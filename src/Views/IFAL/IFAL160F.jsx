/**
 * 程式名稱：資產折舊作業
 * 系統代號：IFAL160F
 * 作    者：張俊寓
 * 日    期：2025/02/10
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
// Layout
import MDLayout from "../../Layout/MD_Layout";
// common
import swal from "../../Common/SweetAlert";
import { doQuOther } from "../../Common/Const";
import { KsiEnum } from "../../Common/Config";
import { newDeltaQuOther } from "../../assets/js/common";
// component
import DropDown from "../../Component/DropDown";
import Input from "../../Component/Input";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { DatePicker } from "../../Component/Calendar";
import DataTable from "../../Component/Datatable";
import {
  IsRequired,
  addDetails,
  isEmpty,
  nvl,
  isObjectEmpty,
} from "../../Common/Function";
import RadioGroup from "../../Component/Radio";

const FPPTYACQM_KIND_MENU = [
  { KEY: "", DESC: "--請選擇--" },
  { KEY: "1", DESC: "1.辦公設備" },
  { KEY: "2", DESC: "2.資訊設備" },
  { KEY: "3", DESC: "3.通訊設備" },
  { KEY: "4", DESC: "4.運輸設備" },
  { KEY: "5", DESC: "5.其他設備" },
  { KEY: "6", DESC: "6.雜項購置" },
  { KEY: "7", DESC: "7.租賃權益改良" },
  { KEY: "8", DESC: "8.無形資產" },
];

const FPPTYACQM_RESO = [
  { KEY: "", DESC: "--請選擇--" },
  { KEY: "1", DESC: "1.購入" },
];

const FPPTYACQM_DEPRE = [
  { KEY: "", DESC: "--請選擇--" },
  { KEY: "1", DESC: "1.正常提取" },
  { KEY: "3", DESC: "3.不提折舊" },
];

const FPPTYACQM_INVENT = [
  { KEY: "", DESC: "--請選擇--" },
  { KEY: "N", DESC: "N.不予盤點" },
  { KEY: "F", DESC: "F.定期盤點" },
  { KEY: "R", DESC: "R.不定期抽盤" },
];

const DURUNTRadio = [
  {
    DESC: "年度",
    KEY: "1",
    disabled: false,
  },
  {
    DESC: "月份",
    KEY: "2",
    disabled: false,
  },
];

const DURABLERadio = [
  {
    DESC: "是",
    KEY: "1",
    disabled: false,
  },
  {
    DESC: "否",
    KEY: "2",
    disabled: false,
  },
];
const baseClassName = `text-black bg-none bg-white  w-full
rounded border-solid border-[1px] focus:border-[2px] border-[#999] focus:border-[#5d8ee5] focus:outline-none focus:bg-white focus:shadow-input-focus
block leading-[1.42857143] pl-2 pr-2 shadow-input disabled:cursor-not-allowed disabled:bg-[#dddddd] disabled:opacity-100`;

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
  const progNo = "IFAL060F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "FPPTYACQM_CODE",
      width: "5em",
      header: "取得單號",
    },
    {
      field: "FPPTYACQM_RESO_C",
      width: "5em",
      header: "取得原因",
    },
    {
      field: "FPPTYACQM_SDATE",
      width: "7em",
      header: "取得日期",
      itemTemplate: (rawData) => {
        let year = rawData.FPPTYACQM_DATE.slice(0, 3);
        let month = rawData.FPPTYACQM_DATE.slice(3, 5);
        let day = rawData.FPPTYACQM_DATE.slice(5, 7);
        return `${year}/${month}/${day}`;
      },
    },
    {
      field: "FPPTYACQM_KIND",
      width: "10em",
      header: "財產類別",
    },
    /* 未定
    {
      field: "",
      width: "15em",
      header: "資產名稱",
    },
    {
      field: "",
      width: "15em",
      header: "供應廠商",
    },
    {
      field: "",
      width: "10em",
      header: "製票號碼",
    },
    {
      field: "",
      width: "10em",
      header: "傳票號碼",
    },
    */
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  const btnTypes = [0, 1, 2, 3, 4, 9, 8, 11];
  //(必要)  4. panelMaster hookform 傳入Mlayout元件
  const masterHookForm = useForm();
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();
  const [details, setDetails] = useState([]);
  const [detailSelectedRowIdx, setDetailSelectedRowIdx] = useState(-1);
  const detailSelectedData = masterHookForm.watch("detailsSelected.0");
  //(必) 明細資料的watch
  const detailsData0 = masterHookForm.watch("detailsData0"); //(選)如果有選擇資料的功能，必須要宣告下面2行

  //(選)如果有選擇資料的功能，必須要宣告下面2行
  const [detailSelections, setDetailSelections] = useState([]);
  const [detailTableSelections, setDetailTableSelections] = useState([]);
  const [FLAG, setFLAG] = useState("");
  // (選) 目前opData (object) 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status (KsiEnum.status)   set方法必須傳入MLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData (目前這頁的grid陣列資料 不共享Mlayout裡的rowdata)  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (選) 目前選中的RowData (該筆資料object 不共享Mlayout裡的selection)  set方法必須傳入MLayout setSelection props
  const [selection, setSelection] = useState({});
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.getValues("searchData");
  // 取得日期
  const [FPPTYACQM_YYMMDD_E, setFPPTYACQM_YYMMDD_E] = useState("");
  const [FPPTYACQM_YYMMDD_S, setFPPTYACQM_YYMMDD_S] = useState("");
  // 財產類別
  const [KIND, setKIND] = useState("");
  // 資產名稱
  const [NA, setNA] = useState("");
  //單位
  const [FUND, setFUND] = useState("");

  //(必) 明細的gridDetails(對應到angular版的gridDetails，為2維陣列)
  let gridDetails = [];
  // #region 第一個明細資料設定
  //(選) 每個detailsData的fieldArray的render key，預設的欄位名稱為id，如果剛好明細資料中有id，要設定此變數
  const details0DataHookKeyName = "uid";
  //(必) 明細資料的資料建立，必須綁定masterHookForm
  const details0DataHook = useFieldArray({
    control: masterHookForm.control,
    name: "detailsData0",
    keyName: details0DataHookKeyName,
  });

  const [MasterClassOut, setMasterClassOut] = useState({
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

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      setFUND(a_arg.searchData.FPPTYACQM_FUND);
      console.log("a_arg", a_arg);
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
      //查詢條件顯示
      setKIND(
        FPPTYACQM_KIND_MENU.find(
          (item) => item.KEY === searchData.FPPTYACQM_KIND
        )?.DESC
      );
      setFPPTYACQM_YYMMDD_E(searchData?.FPPTYACQM_YYMMDD_E);
      setFPPTYACQM_YYMMDD_S(searchData?.FPPTYACQM_YYMMDD_S);
      setNA(searchData?.FPPTYACQM_NA);

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
      //按鈕鎖定
      setFLAG(a_arg.masterData.length > 0 ? a_arg.masterData[0]["FLAG"] : "");
    },
    inserted: () => {
      const l_dt_y = (new Date().getFullYear() - 1911).toString();
      const l_dt_m = (new Date().getMonth() + 1).toString().padStart(2, "0");
      const l_dt_d = new Date().getDate().toString().padStart(2, "0");
      masterHookForm.setValue(
        "editRow.FPPTYACQM_DATE",
        `${l_dt_y}${l_dt_m}${l_dt_d}`
      );
      masterHookForm.setValue("editRow.FPPTYACQM_RESO", "1");
      masterHookForm.setValue("editRow.FPPTYACQM_FUND", FUND);
      masterHookForm.setValue(
        "editRow.FPPTYACQM_SDATE",
        `${l_dt_y}${l_dt_m}${l_dt_d}`
      );
      masterHookForm.setValue(
        "editRow.FPPTYACQM_PASSDATE",
        `${l_dt_y}${l_dt_m}${l_dt_d}`
      );
      masterHookForm.setValue("editRow.FPPTYACQM_UDEPT", "04");
      masterHookForm.setValue("editRow.FPPTYACQM_DEPT", "04");
      masterHookForm.setValue("editRow.FPPTYACQM_PNO", "KSI");
      masterHookForm.setValue("editRow.FPPTYACQM_PTDEPT", "04");
      masterHookForm.setValue("editRow.FPPTYACQM_PTNO", "KSI");
      masterHookForm.setValue("editRow.FPPTYACQM_SPLC", "010");
      masterHookForm.setValue("editRow.FPPTYACQM_KIND", "1");
      masterHookForm.setValue("editRow.FPPTYACQM_PRICE", 0);
      masterHookForm.setValue("editRow.FPPTYACQM_COST", 0);
      masterHookForm.setValue("editRow.FPPTYACQM_NUM", 0);
      masterHookForm.setValue("editRow.FPPTYACQM_DURUNT", "1");
      masterHookForm.setValue("editRow.FPPTYACQM_DURABLE", "1");
      masterHookForm.setValue("editRow.FPPTYACQM_DEPRE", "1");
      masterHookForm.setValue("editRow.FPPTYACQM_INVENT", "F");
      masterHookForm.setValue("editRow.FPPTYACQM_DURYEAR", 5);
      masterHookForm.setValue(
        "editRow.FPPTYACQM_GUDATE",
        `${l_dt_y}${l_dt_m}${l_dt_d}`
      );
      masterHookForm.setValue("editRow.FPPTYACQM_GUMO", 0);
      masterHookForm.setValue("editRow.FPPTYACQM_UMO", 60);
      masterHookForm.setValue("editRow.FPPTYACQM_GROUP", "");
      masterHookForm.setValue("editRow.FPPTYACQM_SUPPLY", "");
      masterHookForm.setValue("editRow.FPPTYACQM_FFIRM", "");
      masterHookForm.setValue("editRow.FPPTYACQM_PASSNO", "");
      masterHookForm.setValue("editRow.FPPTYACQM_PAY_NO", "");
      masterHookForm.setValue("editRow.FPPTYACQM_TEL", "");
      masterHookForm.setValue("editRow.FPPTYACQM_UNIT", "");
      masterHookForm.setValue("editRow.FPPTYACQM_NA", "");
      masterHookForm.setValue("editRow.FPPTYACQM_SPECS", "");
      masterHookForm.setValue("editRow.FPPTYACQM_MEMO", "");
      masterHookForm.setValue("editRow.FPPTYACQM_BRAND", "");
      masterHookForm.setValue("editRow.FPPTYACQM_GUNO", "");
      let l_delta = newDeltaQuOther();
      l_delta.name = "GET_FPPTYACQM_CODE";
      l_delta.oldRow = {};
      doQuOther(progNo, l_delta).then((result) => {
        masterHookForm.setValue("editRow.FPPTYACQM_CODE", result.CODE);
        // masterHookForm.trigger();

        // fetchDetails(1);
      });
    },
    posting: (a_arg) => {
      //若有VALUE為null的欄位，將其改為空字串
      const replaceNullWithEmptyString = (obj) => {
        for (let key in obj) {
          if (obj[key] === null) {
            obj[key] = "";
          } else if (typeof obj[key] === "object" && obj[key] !== null) {
            replaceNullWithEmptyString(obj[key]);
          }
        }
      };
      replaceNullWithEmptyString(l_delta);
    },
    posted_error: () => {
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
  };

  addDetails(
    gridDetails,
    false, //明細選取(控制按鈕顯示或隱藏)
    false, //明細複製(控制按鈕顯示或隱藏)
    false, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "FPPTYACQD_CODE",
        width: "75px",
        header: "資產編號",
        itemTemplate: (rawData, rowIdx) => {
          console.log(details0DataHook.fields[rowIdx]);
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].FPPTYACQD_CODE`}
              // rules={{
              //   required: { value: true, message: "【資產編號】不可空白!" },
              // }}
              render={({ field: { value }, fieldState: { error } }) => (
                <div className="flex flex-wrap">
                  <div className="w-full md:w-1/6 control-title">
                    <ErrorIcon error={error} />
                  </div>
                  <div className="w-full md:w-full text-black">
                    <div>{value}</div>
                  </div>
                </div>
              )}
            />
          );
        },
      },
      {
        field: "FPPTYACQD_SEQ",
        width: "43px",
        header: "序號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].FPPTYACQD_SEQ`}
              // rules={{
              //   required: {
              //     value: true,
              //     message: "【序號】不可空白!",
              //   },
              // }}
              render={({ field: { value }, fieldState: { error } }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title ">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-full text-black">
                      <div>{value}</div>
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "會計科目_name",
        width: "120px",
        header: "會計科目",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].會計科目_name`}
              render={({ field: { value }, fieldState: { error } }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title ">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-full text-black">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData?.DL_FPPTYACQD_PTDEPT ?? []}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "FPPTYACQD_DATE",
        width: "100px",
        header: "取得日期",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].FPPTYACQD_DATE`}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-w-full">
                      <DatePicker value={value ?? ""} setValue={onChange} />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "取得原價_name",
        width: "100px",
        header: "取得原價",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].取得原價_name`}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-w-full">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="number"
                        isThousandedNumber={true}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "FPPTYACQD_FIXAMT",
        width: "100px",
        header: "改良或修理",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].FPPTYACQD_FIXAMT`}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-w-full">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="number"
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "預留殘值_name",
        width: "100px",
        header: "預留殘值",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].預留殘值_name`}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-w-full">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="number"
                        isThousandedNumber={true}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "取得原價減殘值_name",
        width: "120px",
        header: "取得原價減殘",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].取得原價減殘值_name`}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-w-full">{value}</div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "截至上期累積折舊數_name",
        width: "155px",
        header: "截至上期累積折舊數",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].截至上期累積折舊數_name`}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-w-full">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="number"
                        isThousandedNumber={true}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "本期提列數_name",
        width: "100px",
        header: "本期提列數",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].本期提列數_name`}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-w-full">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="number"
                        isThousandedNumber={true}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "累積提列數_name",
        width: "100px",
        header: "累積提列數",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].累積提列數_name`}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-w-full">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="number"
                        isThousandedNumber={true}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "未折減餘額_name",
        width: "100px",
        header: "未折減餘額",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].未折減餘額_name`}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-w-full">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="number"
                        isThousandedNumber={true}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "備註_name",
        width: "200px",
        header: "備註",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].備註_name`}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-w-full">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
    ],
    events.detailDeletingEvent,
    events.detailDeletedEvent,
    events.detailCopyedEvent,
    events.detailCopyingEvent,
    details0DataHook,
    details0DataHookKeyName,
    masterHookForm,
    details
  );

  //選擇明細行的改變資料函式
  const onDetailsSelectionChange = useCallback(
    (detailIndex) => (event) => {
      const { value, rowIdx } = event;
      let newSelections = [];
      newSelections[0] = value;

      switch (detailIndex) {
        case 0:
          setDetailSelections(value);
          setDetailTableSelections(newSelections);
          setDetailSelectedRowIdx(rowIdx);
          break;
        default:
          break;
      }

      const detailsData = masterHookForm.getValues(`detailsData${detailIndex}`);
      for (let key in detailsData[rowIdx]) {
        if (value.hasOwnProperty(key)) {
          masterHookForm.setValue(
            `detailsSelected.${detailIndex}.${key}`,
            detailsData[rowIdx][key]
          );
        }
      }
      masterHookForm.trigger(`detailsSelected.${detailIndex}`);
    },
    [
      masterHookForm,
      setDetailSelections,
      setDetailTableSelections,
      setDetailSelectedRowIdx,
    ]
  );

  //在變更欄位時，要同步更新其他欄位的值的資料
  const getDetailHookInfo = (detailIndex) => {
    const hookMap = {
      0: {
        getValues: () => masterHookForm.getValues("detailsData0"),
        dataHook: details0DataHook,
        selectedRowIdx: detailSelectedRowIdx,
      },
    };

    return hookMap[detailIndex];
  };

  // #region 取得會簽請購明細
  const fetchDetails = async (value) => {
    if (detailsData0.length === 0) {
      const l_delta = newDeltaQuOther();
      l_delta.name = "CREAT_FNFPPTYACQD_DATA"; // Specify the query
      l_delta.oldRow["DATE"] = editRow.FPPTYACQM_DATE;
      l_delta.oldRow["FUND"] = editRow.FPPTYACQM_FUND;
      l_delta.oldRow["NO"] = editRow.FPPTYACQM_CODE;
      l_delta.oldRow["CODE"] = editRow.FPPTYACQM_CODE;
      l_delta.oldRow["DEPT"] = editRow.FPPTYACQM_DEPT;
      l_delta.oldRow["PNO"] = editRow.FPPTYACQM_PNO;
      l_delta.oldRow["PTDEPT"] = editRow.FPPTYACQM_PTDEPT;
      l_delta.oldRow["PTNO"] = editRow.FPPTYACQM_PTNO;
      l_delta.oldRow["UDEPT"] = editRow.FPPTYACQM_UDEPT;
      l_delta.oldRow["SPLC"] = editRow.FPPTYACQM_SPLC;
      l_delta.oldRow["SLOC"] = editRow.FPPTYACQM_SLOC;
      l_delta.oldRow["TEL"] = editRow.FPPTYACQM_TEL;
      l_delta.oldRow["UNIT"] = editRow.FPPTYACQM_UNIT;
      l_delta.oldRow["PRICE"] = editRow.FPPTYACQM_PRICE;
      l_delta.oldRow["NUM"] = editRow.FPPTYACQM_NUM;

      doQuOther(progNo, l_delta)
        .then((result) => {
          if (result.CREAT_FNFPPTYACQD_DATA.length === 0) {
            swal.fire("資產明細產生異常", "", "error");
            return;
          } else {
            masterHookForm.setValue("detailsData0", []); //先將明細清空
            masterHookForm.setValue(
              "detailsData0",
              result.CREAT_FNFPPTYACQD_DATA
            );
            setDetailSelectedRowIdx(0);
            var I_detail = masterHookForm.getValues("detailsData0");
            onDetailsSelectionChange(I_detail[0], 0);
          }
        })
        .catch((error) => {
          console.log(error);
        });
    } else {
      if (value != null && value != 0) {
        const result = await swal.fire({
          title:
            "此操作會將畫面下方【資產明細】資料清除，並依照數量重新產生資產明細資料，是否繼續？",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "是",
          cancelButtonText: "否",
        });

        if (result.isConfirmed) {
          const l_delta = newDeltaQuOther();
          l_delta.name = "CREAT_FNFPPTYACQD_DATA"; // Specify the query
          l_delta.oldRow["DATE"] = editRow.FPPTYACQM_DATE;
          l_delta.oldRow["FUND"] = editRow.FPPTYACQM_FUND;
          l_delta.oldRow["NO"] = editRow.FPPTYACQM_CODE;
          l_delta.oldRow["CODE"] = editRow.FPPTYACQM_CODE;
          l_delta.oldRow["DEPT"] = editRow.FPPTYACQM_DEPT;
          l_delta.oldRow["PNO"] = editRow.FPPTYACQM_PNO;
          l_delta.oldRow["PTDEPT"] = editRow.FPPTYACQM_PTDEPT;
          l_delta.oldRow["PTNO"] = editRow.FPPTYACQM_PTNO;
          l_delta.oldRow["UDEPT"] = editRow.FPPTYACQM_UDEPT;
          l_delta.oldRow["SPLC"] = editRow.FPPTYACQM_SPLC;
          l_delta.oldRow["SLOC"] = editRow.FPPTYACQM_SLOC;
          l_delta.oldRow["TEL"] = editRow.FPPTYACQM_TEL;
          l_delta.oldRow["UNIT"] = editRow.FPPTYACQM_UNIT;
          l_delta.oldRow["PRICE"] = editRow.FPPTYACQM_PRICE;
          l_delta.oldRow["NUM"] = editRow.FPPTYACQM_NUM;

          doQuOther(progNo, l_delta)
            .then((result) => {
              if (result.CREAT_FNFPPTYACQD_DATA.length === 0) {
                swal.fire("資產明細產生異常", "", "error");
                return;
              } else {
                masterHookForm.setValue("detailsData0", []); //先將明細清空
                masterHookForm.setValue(
                  "detailsData0",
                  result.CREAT_FNFPPTYACQD_DATA
                );
                setDetailSelectedRowIdx(0);
                var I_detail = masterHookForm.getValues("detailsData0");
                onDetailsSelectionChange(I_detail[0], 0);
              }
            })
            .catch((error) => {
              console.log(error);
            });
        } else {
          masterHookForm.setValue("editRow.FPPTYACQMI_NUM", 0);
        }
      }
    }
  };

  //若是進入編輯狀態，抓取第一個為預設選擇
  useEffect(() => {
    if (status === KsiEnum.status.edit) {
      if (
        detailsData0 &&
        detailsData0.length > 0 &&
        isEmpty(detailSelectedData)
      ) {
        onDetailsSelectionChange(0)(detailsData0[0], 0);
      }
      masterHookForm.trigger();
    }
  }, [
    masterHookForm,
    status,
    detailSelectedData,
    detailsData0,
    onDetailsSelectionChange,
  ]);

  return (
    <>
      <MDLayout
        title={`7.1.6 資產折舊作業(IFAL060F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        events={events}
        columnDefs={columnDefs}
        setOpData={setOpData}
        setStatus={setStatus}
        setRowData={setRowData}
        setSelection={setSelection}
        selection={selection}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        detailsDataHooks={[details0DataHook]}
        details={details}
        setDetails={setDetails}
      >
        {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
        <MDLayout.rightNavBtn>
          {status !== 2 && (
            <>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => console.log("前月資料生成")}
                >
                  <span>前月資料生成</span>
                </button>
              </div>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => console.log("轉製傳票")}
                >
                  <span>轉製傳票</span>
                </button>
              </div>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => console.log("匯出Excel")}
                >
                  <span>匯出Excel</span>
                </button>
              </div>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => console.log("折舊計算")}
                >
                  <span>折舊計算</span>
                </button>
              </div>
            </>
          )}
        </MDLayout.rightNavBtn>

        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MDLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-5">
            {/** =======================取得日期======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">會計年月</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={FPPTYACQM_YYMMDD_S}
                setValue={setFPPTYACQM_YYMMDD_S}
                type="text"
                placeholder="會計年月"
                disabled={true}
              />
            </div>
            {/** =======================財產類別======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">財產類別</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <DropDown
                value={KIND}
                setValue={setKIND}
                data={[]}
                placeholder="財產類別"
                disabled={true}
              />
            </div>
            {/** =======================資產名稱======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">資產名稱</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={NA}
                setValue={setNA}
                type="text"
                placeholder="財產類別"
                disabled={true}
              />
            </div>
          </div>
        </MDLayout.panelGridMaster>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MDLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.會計年月_name"
              rules={{
                required: {
                  value: IsRequired("會計年月_name", MasterClassOut, status),
                  message: "【會計年月】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      會計年月
                    </label>
                  </div>
                  <div className="col-span-1">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_CODE"
              rules={{
                required: {
                  value: IsRequired("FPPTYACQM_CODE", MasterClassOut, status),
                  message: "【取得單號】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      取得單號
                    </label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_DATE"
              rules={{
                required: {
                  value: IsRequired("FPPTYACQM_DATE", MasterClassOut, status),
                  message: "【取得日期】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      取得日期
                    </label>
                  </div>
                  <div className="col-span-2">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      disabled
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_RESO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得原因</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={FPPTYACQM_RESO || []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_SDATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">開始使用日</label>
                  </div>
                  <div className="col-span-2">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_PASSDATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">憑證日期</label>
                  </div>
                  <div className="col-span-2">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_PASSNO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">憑證號碼</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_SUPPLY"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">供應廠商</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData?.DL_FPPTYACQM_SUPPLY ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_UDEPT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">使用部門</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData?.DL_FPPTYACQD_UDEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_DEPT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得部門</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData?.DL_FPPTYACQM_DEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_PNO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得人員</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData?.DL_FPPTYACQM_PNO ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_PTDEPT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保管部門</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData?.DL_FPPTYACQM_PTDEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_PTNO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保管人員</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData?.DL_FPPTYACQM_PTNO ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_SPLC"
              rules={{
                required: { value: true, message: "【存放位置】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">存放位置</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData?.DL_FPPTYACQM_SPLC ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_KIND"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">財產類別</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={FPPTYACQM_KIND_MENU || []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_DURYEAR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">耐用年數(年)</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_UMO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">耐用年數(月)</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_TEL"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">分機</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_UNIT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">單位</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_DURUNT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title items-center">
                    <ErrorIcon error={error} />
                    <label className="control-label">耐用單位</label>
                  </div>
                  <div className="col-span-2 w-full flex flex-wrap items-center">
                    <RadioGroup
                      items={DURUNTRadio}
                      selectedValue={value}
                      onSelectedValue={onChange}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_NA"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">資產名稱</label>
                  </div>
                  <div className="col-span-10">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_SPECS"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">型號規格</label>
                  </div>
                  <div className="col-span-10">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_MEMO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">資產描述</label>
                  </div>
                  <div className="col-span-10">
                    <textarea
                      value={value ?? ""}
                      onChange={onChange}
                      rows={5}
                      className={`${baseClassName} text-right`}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_BRAND"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">廠牌</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_FFIRM"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">維修廠商</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData?.DL_FPPTYACQM_FFIRM ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.每年折舊金額"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">每年折舊金額</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      isThousandedNumber={true}
                      type="text"
                      disabled
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_PRICE"
              rules={{
                required: { value: true, message: "【取得單價】不可為0!" },
                min: 1,
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得單價</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={(price) => {
                        masterHookForm.setValue(
                          "editRow.FPPTYACQM_COST",
                          price * editRow.FPPTYACQM_NUM
                        );
                        onChange(price);
                      }}
                      type="number"
                      isThousandedNumber={true}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_NUM"
              rules={{
                required: { value: true, message: "【取得數量】不可為0!" },
                min: 1,
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得數量</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={(num) => {
                        masterHookForm.setValue(
                          "editRow.FPPTYACQM_COST",
                          num * editRow.FPPTYACQM_PRICE
                        );
                        onChange(num);
                        fetchDetails(num);
                      }}
                      type="number"
                      isThousandedNumber={true}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_COST"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得成本</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      disabled={true}
                      isThousandedNumber={true}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_DEPRE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">折舊狀況</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={FPPTYACQM_DEPRE || []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_INVENT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">盤點方式</label>
                  </div>
                  <div className="col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={FPPTYACQM_INVENT || []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQM_GUNO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保證書編號</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="gridDetailPanel">
            <Controller
              control={masterHookForm.control}
              name="detailsData0"
              render={({ field: { value } }) => (
                <DataTable
                  columns={gridDetails[0].columnDefs}
                  value={value}
                  scrollable
                  scrollHeight={"450px"}
                  paginator={false}
                  selectable
                  selectionAccordance="index"
                  selectionMode="checkbox"
                  selectedRowIdx={detailSelectedRowIdx}
                  onSelectionChange={onDetailsSelectionChange(0)} // 修改這一行
                  selection={detailSelections}
                  resizableColumns
                />
              )}
            />
          </div>
        </MDLayout.panelMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MDLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="searchData.會計年月_name"
                render={({ field: { onChange, value } }) => {
                  return (
                    <>
                      <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                        <label className={`control-label required-label`}>
                          會計年月
                        </label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="text"
                          maxLength={5}
                          clearable
                        />
                      </div>
                    </>
                  );
                }}
              />
            </div>
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.FPPTYACQM_KIND"
              render={({ field: { onChange, value } }) => {
                return (
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                      <label className={`control-label`}>財產類別</label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={FPPTYACQM_KIND_MENU || []}
                        clearable
                      />
                    </div>
                  </div>
                );
              }}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.FPPTYACQM_NA"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label `}> 資產名稱</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-7">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.FPPTYACQM_NO"
              render={({ field: { onChange, value } }) => {
                return (
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                      <label className={`control-label`}>資產編號</label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData?.QL_FPPTYACQD_NO ?? []}
                        clearable
                      />
                    </div>
                  </div>
                );
              }}
            />
          </div>
        </MDLayout.panelSearch>
      </MDLayout>
    </>
  );
};

export default Index;
