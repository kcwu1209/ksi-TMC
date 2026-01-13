/**
 * 程式名稱：資產增加作業
 * 系統代號：IFAL010F
 * 作    者：陳鉦
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useEffect, useState, useRef } from "react";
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
import { _doInsDetailRow, _doSave } from "../../Layout/mylib";
import {
  faRectangleList,
  faSearch,
  faMagnifyingGlass,
  faFloppyDisk,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { QuBtn } from "../../Component/QuModal";
import IFAL110Q from "./IFAL110Q";

const FPPTYACQM_RESO = [
  { KEY: "1", DESC: "01.新購" },
  { KEY: "2", DESC: "02.贈入" },
  { KEY: "3", DESC: "03.盤盈" },
  { KEY: "4", DESC: "04.改良" },
];

const FPPTYACQM_DEPRE = [
  { KEY: "1", DESC: "1.正常提取" },
  { KEY: "2", DESC: "2.不提折舊" },
];

const FPPTYACQM_INVENT = [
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

const typeRadio = [
  {
    DESC: "全部",
    KEY: "0",
    disabled: false,
  },
  {
    DESC: "未審核",
    KEY: "1",
    disabled: false,
  },
  {
    DESC: "未過帳",
    KEY: "2",
    disabled: false,
  },
];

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
  const progNo = "IFAL010F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "LAAM_CODE",
      width: "200px",
      header: "取得單號",
    },
    {
      field: "LAAM_RESO",
      width: "200px",
      header: "取得原因",
    },
    {
      field: "LAAM_DATE",
      width: "200px",
      header: "取得日期",
    },
    {
      field: "LAAM_KIND",
      width: "250px",
      header: "資產類別",
    },
    {
      field: "LAAM_NA",
      width: "200px",
      header: "資產名稱",
    },
  ];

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
  // 單位別
  const [CMP, setCMP] = useState("");
  // 取得日期
  const [LAAM_DATE_E, setLAAM_DATE_E] = useState("");
  const [LAAM_DATE_B, setLAAM_DATE_B] = useState("");
  // 財產類別
  const [KIND, setKIND] = useState(null);
  // 資產名稱
  const [NA, setNA] = useState("");

  //審核
  const check = masterHookForm.watch("editRow.LAAM_ADATE");
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //審核後隱藏存檔跟刪除按鈕
  const btnTypes = masterHookForm.watch("editRow.LAAM_ADATE")
    ? [0, 1, 2, 3, 4, 5, 11]
    : [0, 1, 2, 3, 4, 5, 9, 8, 11];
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
  const formattedDate = new Date()
    .toLocaleString("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
    .replace(/\//g, "-")
    .replace(",", "");
  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      searchHookForm.setValue("searchData.LAAM_BILLTYPE", "0");
    },
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: (a_arg) => {
      var Errmsg = "";
      if (
        !isEmpty(searchHookForm.getValues("searchData.LAAM_DATE_B")) &&
        !isEmpty(searchHookForm.getValues("searchData.LAAM_DATE_E"))
      ) {
        if (
          parseInt(searchHookForm.getValues("searchData.LAAM_DATE_E")) <
          parseInt(searchHookForm.getValues("searchData.LAAM_DATE_B"))
        ) {
          Errmsg += "日期(迄)不可小於日期(起)";
        }
      }
      if (isEmpty(searchHookForm.getValues("searchData.LAAM_CMP"))) {
        Errmsg += "單位別不可空白!</br>";
      }
      if (
        isEmpty(
          searchHookForm.getValues("searchData.LAAM_DATE_E") &&
            searchHookForm.getValues("searchData.LAAM_DATE_B")
        )
      ) {
        Errmsg += "取得日期不可空白!</br>";
      }
      if (Errmsg != "") {
        a_arg.message = Errmsg;
        a_arg.cancel = true;
      }
    },
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      //查詢條件顯示
      setKIND(
        opData.QL_FPPTYACQM_KIND_MENU.find(
          (item) => item.KEY === searchData.LAAM_KIND
        )?.KEY
      );
      setLAAM_DATE_B(searchData?.LAAM_DATE_B);
      setLAAM_DATE_E(searchData?.LAAM_DATE_E);
      setCMP(searchData?.LAAM_CMP);
      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
      //按鈕鎖定
      setFLAG(a_arg.masterData.length > 0 ? a_arg.masterData[0]["FLAG"] : "");
    },
    inserted: () => {
      masterHookForm.setValue("editRow.LAAM_DATE", formattedDate);
      masterHookForm.setValue("editRow.LAAM_CMP", searchData.LAAM_CMP);
      masterHookForm.setValue("editRow.LAAM_RESO", "1");
      masterHookForm.setValue("editRow.LAAM_GET_QTY", 1);
      masterHookForm.setValue("editRow.LAAM_SDATE", formattedDate);
      masterHookForm.setValue("editRow.LAAM_DEPRE", "1");
      masterHookForm.setValue("editRow.LAAM_INVENT", "F");
      masterHookForm.setValue("editRow.LAAM_DURUNT", "1");
      masterHookForm.setValue("editRow.LAAM_DURABLE", "1");
      masterHookForm.setValue("editRow.LAAM_ADATE", "");
      masterHookForm.setValue("editRow.LAAM_ANO", "");
    },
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
    deleting: () => {},
    quModalCallbacked: (a_arg) => {
      if (
        a_arg.dst &&
        typeof a_arg.dst === "string" &&
        a_arg.dst == "GET_KIND".toUpperCase()
      ) {
        masterHookForm.setValue(
          `editRow.LAAM_KIND`,
          a_arg.oldRow.LKIND_KIND_NO5
        );
        masterHookForm.trigger();
      }
    },
    detailInsertedEvent: () => {},
    goBack: () => {},
  };

  addDetails(
    gridDetails,
    false, //明細選取(控制按鈕顯示或隱藏)
    false, //明細複製(控制按鈕顯示或隱藏)
    false, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "LAAD_SEQ",
        width: "50px",
        header: "序號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LAAD_SEQ}
              name={`detailsData0.[${rowIdx}].LAAD_SEQ`}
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
        field: "LAAD_COST",
        width: "100px",
        header: "取得單價",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.LAAD_COST}
              name={`detailsData0.[${rowIdx}].LAAD_COST`}
              rules={{
                required: { value: true, message: "【取得單價】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title">
                      {" "}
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
        field: "LAAD_KEEP_DEPT",
        width: "200px",
        header: "保管部門",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LAAD_KEEP_DEPT}
              name={`detailsData0.[${rowIdx}].LAAD_KEEP_DEPT`}
              rules={{
                required: { value: true, message: "【保管部門】不可空白!" },
              }}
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_FPPTYACQM_PTDEPT}
                        onChange={() => GET_DETAILS_PTNO(rowIdx)}
                        clearable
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
        field: "LAAD_KEEP_ID",
        width: "150px",
        header: "保管人員",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LAAD_KEEP_ID}
              name={`detailsData0.[${rowIdx}].LAAD_KEEP_ID`}
              rules={{
                required: { value: true, message: "【保管人員】不可空白!" },
              }}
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={ptNoUseRef?.value ?? []}
                        clearable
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
        field: "LAAD_USE_UDEPT",
        width: "200px",
        header: "使用部門",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LAAD_USE_DEPT}
              name={`detailsData0.[${rowIdx}].LAAD_USE_DEPT`}
              rules={{
                required: { value: true, message: "【使用部門】不可空白!" },
              }}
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_FPPTYACQD_PTDEPT}
                        clearable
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
        field: "LAAD_PLACE",
        width: "200px",
        header: "存放位置",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LAAD_PLACE}
              name={`detailsData0.[${rowIdx}].LAAD_PLACE`}
              rules={{
                required: { value: true, message: "【存放位置】不可空白!" },
              }}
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_FPPTYACQM_SPLC}
                        clearable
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
        field: "LAAD_A_ACNTNO",
        width: "200px",
        header: "資產科目",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LAAD_A_ACNTNO}
              name={`detailsData0.[${rowIdx}].LAAD_A_ACNTNO`}
              rules={{
                required: { value: true, message: "【資產科目】不可空白!" },
              }}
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_LAAD_A_ACNTNO ?? []}
                        clearable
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
        field: "LAAD_C_ACNTNO",
        width: "200px",
        header: "費用科目",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LAAD_C_ACNTNO}
              name={`detailsData0.[${rowIdx}].LAAD_C_ACNTNO`}
              rules={{
                required: { value: true, message: "【費用科目】不可空白!" },
              }}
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_LAAD_C_ACNTNO ?? []}
                        clearable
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
        field: "LAAD_USE",
        width: "200px",
        header: "用途別",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LAAD_USE}
              name={`detailsData0.[${rowIdx}].LAAD_USE`}
              rules={{
                required: { value: true, message: "【用途別】不可空白!" },
              }}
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_LAAD_USE ?? []}
                        clearable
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
        field: "LAAD_TEL",
        width: "200px",
        header: "分機",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LAAD_TEL}
              name={`detailsData0.[${rowIdx}].LAAD_TEL`}
              render={({ field: { onChange, value } }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className="w-full md:w-1/6 control-title"></div>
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

  const ptNoUseRef = useRef(null);
  const groupUseRef = useRef(null);

  useEffect(() => {
    if (editRow && editRow.LAAM_KEEP_DEPT) {
      GET_PTNO();
    }
  }, [editRow]);
  const onDetailsSelectionChange = (selections) => {
    setDetailSelections([...selections]);
  };

  //產生明細按鈕
  const handleAddRows = async () => {
    // 取得目前的數量
    const num = masterHookForm.getValues("editRow.LAAM_GET_QTY");
    const prevNum = masterHookForm.getValues("prevNum") || 0;

    // 驗證數量是否有效
    if (!num || isNaN(num) || num <= 0) {
      swal.fire("【取得數量】不可為0或非數字！", "", "error");
      return;
    }

    // 判斷是否需要提示
    if (prevNum !== 0 && prevNum !== num) {
      const result = await swal.fire({
        title: "此操作將會清除現有的明細</br>並重新新增，是否繼續？",
        text: "確認後，將根據[取得數量]重新產生明細資料。",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "確認",
        cancelButtonText: "取消",
      });

      if (!result.isConfirmed) {
        return;
      }
    }

    // 清空現有明細
    details0DataHook.replace([]);

    // 從 editRow 獲取相關值
    const acquisitionPrice = masterHookForm.getValues("editRow.LAAM_GET_AMT");
    const assetCodeGroupKey = masterHookForm.getValues("editRow.LAAM_KIND");
    const assetCodeGroupDesc = opData.DL_FPPTYACQM_GROUP.find(
      (item) => item.KEY === assetCodeGroupKey
    )?.KEY;
    const ptDept = masterHookForm.getValues("editRow.LAAM_KEEP_DEPT");
    const ptNo = masterHookForm.getValues("editRow.LAAM_KEEP_ID");
    const uDept = masterHookForm.getValues("editRow.LAAM_USE_DEPT");
    const splc = masterHookForm.getValues("editRow.LAAM_PLACE");
    const tel = masterHookForm.getValues("editRow.LAAM_TEL");
    const aactno = masterHookForm.getValues("editRow.LAAD_A_ACNTNO"); //資產科目 主檔區沒有 明細需要
    const cactno = masterHookForm.getValues("editRow.LAAD_C_ACNTNO"); //費用科目 主檔區沒有 明細需要
    const use = masterHookForm.getValues("editRow.LAAD_USE"); //用途別 主檔區沒有 明細需要

    // 動態新增行
    for (let i = 0; i < num; i++) {
      _doInsDetailRow(
        0,
        status,
        gridDetails,
        events.detailInsertingEvent,
        events.detailInsertedEvent,
        (dataIndex, l_newRow) => {
          l_newRow.LAAD_COST = acquisitionPrice;
          l_newRow.LAAD_NO = assetCodeGroupDesc;
          l_newRow.LAAD_SEQ = i + 1;
          l_newRow.LAAD_KEEP_DEPT = ptDept;
          l_newRow.LAAD_KEEP_ID = ptNo;
          l_newRow.LAAD_USE_DEPT = uDept;
          l_newRow.LAAD_PLACE = splc;
          l_newRow.LAAD_TEL = tel;
          l_newRow.LAAD_A_ACNTNO = aactno;
          l_newRow.LAAD_C_ACNTNO = cactno;
          l_newRow.LAAD_USE = use;
          details0DataHook.append(l_newRow);
        },
        null,
        detailsData0,
        details
      );
    }
    // 更新 prevNum
    masterHookForm.setValue("prevNum", num);
    masterHookForm.trigger();
    swal.fire("已成功新增明細", "", "success");
  };

  //取得成本計算
  const calculateCost = (price, num) => price * num;
  const price = masterHookForm.watch("editRow.LAAM_GET_AMT");
  const num = masterHookForm.watch("editRow.LAAM_GET_QTY");

  // 動態計算成本
  useEffect(() => {
    if (price && num) {
      const cost = calculateCost(price, num);
      masterHookForm.setValue("editRow.LAAM_COST", cost);
    }
  }, [price, num]); // 監聽 price 和 num 的變化

  //刷新下拉 - 取得人員
  const GET_PNO = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "CHG_FPPTYACQM_PNO";
    l_delta.oldRow["FPPTYACQM_DEPT"] = editRow.LAAM_GET_DEPT;
    doQuOther(progNo, l_delta)
      .then((result) => {
        const updatedOpData = {
          ...opData,
          DL_FPPTYACQM_PNO: result.DL_FPPTYACQM_PNO,
        };
        setOpData(updatedOpData);
        if (
          updatedOpData.DL_FPPTYACQM_PNO.length !== 0 &&
          !updatedOpData.DL_FPPTYACQM_PNO.find(
            (item) => item.KEY === editRow.LAAM_GET_ID
          )
        ) {
          masterHookForm.setValue(
            "editRow.LAAM_GET_ID",
            updatedOpData.DL_FPPTYACQM_PNO[0].KEY
          );
        } else if (editRow.LAAM_GET_ID == null) {
          masterHookForm.setValue(
            "editRow.LAAM_GET_ID",
            updatedOpData.DL_FPPTYACQM_PNO[0].KEY
          );
        }
        masterHookForm.trigger();
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //刷新下拉 - 保管人員
  const GET_PTNO = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "CHG_FPPTYACQM_PTNO";
    l_delta.oldRow["FPPTYACQM_PTDEPT"] = editRow.LAAM_KEEP_DEPT;
    doQuOther(progNo, l_delta)
      .then((result) => {
        ptNoUseRef.value = result.DL_FPPTYACQM_PTNO;

        if (
          result.DL_FPPTYACQM_PTNO.length !== 0 &&
          !result.DL_FPPTYACQM_PTNO.find(
            (item) => item.KEY === editRow.LAAM_KEEP_ID
          )
        ) {
          masterHookForm.setValue(
            "editRow.LAAM_KEEP_ID",
            result.DL_FPPTYACQM_PTNO[0].KEY
          );
        } else if (editRow.LAAM_KEEP_ID == null) {
          masterHookForm.setValue(
            "editRow.LAAM_KEEP_ID",
            result.DL_FPPTYACQM_PTNO[0].KEY
          );
        }
        masterHookForm.trigger();
      })
      .catch((error) => {
        console.log(error);
      });
  };

  /**
   * 明細表格中取得保管人員下拉
   */
  const GET_DETAILS_PTNO = (rowIdx) => {
    const value = masterHookForm.watch(
      `detailsData0.[${rowIdx}].LAAD_KEEP_DEPT`
    );
    console.log("GET_DETAILS_PTNO", value);
    if (value && value !== "") {
      let l_delta = newDeltaQuOther();
      l_delta.name = "CHG_FPPTYACQM_PTNO";
      l_delta.oldRow["FPPTYACQM_PTDEPT"] = value;
      doQuOther(progNo, l_delta)
        .then((result) => {
          ptNoUseRef.value = result.DL_FPPTYACQM_PTNO;

          if (
            result.DL_FPPTYACQM_PTNO.length !== 0 &&
            !result.DL_FPPTYACQM_PTNO.find(
              (item) => item.KEY === editRow.LAAM_KEEP_ID
            )
          ) {
            masterHookForm.setValue(
              "editRow.LAAM_KEEP_ID",
              result.DL_FPPTYACQM_PTNO[0].KEY,
              { shouldDirty: true, shouldValidate: true }
            );
          } else if (editRow.LAAM_KEEP_ID == null) {
            masterHookForm.setValue(
              "editRow.LAAM_KEEP_ID",
              result.DL_FPPTYACQM_PTNO[0].KEY,
              { shouldDirty: true, shouldValidate: true }
            );
          }
          masterHookForm.trigger();
        })
        .catch((error) => {
          console.log(error);
        });
    }
  };

  //取得審核時間
  const GET_LAAM_ADATE_ANO = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_LAAM_ADATE_ANO";
    doQuOther(progNo, l_delta)
      .then((queryResult) => {
        if (!queryResult || !queryResult.rtn_Row) {
          throw new Error("無法取得審核時間資料");
        }

        swal
          .fire({
            title: "確定要執行【審核】嗎？</br>審核後資料將無法異動！",
            text: "",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "確認",
            cancelButtonText: "取消",
          })
          .then((swalResult) => {
            if (swalResult.isConfirmed) {
              // 設定審核時間與審核編號
              masterHookForm.setValue(
                "editRow.LAAM_ADATE",
                queryResult.rtn_Row.LAAM_ADATE
              );
              masterHookForm.setValue(
                "editRow.LAAM_ANO",
                queryResult.rtn_Row.LAAM_ANO
              );
              events.doSave();
            }
          });
      })
      .catch((error) => {
        console.error("取得審核時間失敗:", error);
      });
  };

  //刷新下拉 - 資產科目 費用科目 用途別
  const GET_DETAIL_FNLKIND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DETAIL_FNLKIND";
    l_delta.oldRow["LKIND_KIND_NO"] = editRow.LAAM_KIND;
    doQuOther(progNo, l_delta)
      .then((result) => {
        groupUseRef.value = result.rtn_Row;

        if (result.rtn_Row.length !== 0) {
          masterHookForm.setValue(
            "editRow.LAAD_A_ACNTNO",
            groupUseRef.value.A_ACNTNO
          );
          masterHookForm.setValue(
            "editRow.LAAD_C_ACNTNO",
            groupUseRef.value.C_ACNTNO
          );
          masterHookForm.setValue("editRow.LAAD_USE", groupUseRef.value.USE);
        }
        masterHookForm.trigger();
      })
      .catch((error) => {
        console.log(error);
      });
  };

  return (
    <>
      <MDLayout
        title={`資產增加作業(IFAL010F)`}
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
        setMasterClassOut={setMasterClassOut}
      >
        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MDLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            {/** =======================單位別======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">單位別</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-3">
              <DropDown
                value={CMP ?? ""}
                setValue={setCMP}
                placeholder="單位別"
                data={opData.QL_LAST_CMP ?? []}
                disabled={true}
              />
            </div>
            {/** =======================取得日期======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
              <label className="control-label">取得日期</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <DatePicker
                value={LAAM_DATE_B ?? ""}
                setValue={setLAAM_DATE_B}
                placeholder="取得日期"
                disabled={true}
              />
            </div>
            <div
              className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1 control-title"
              style={{ textAlign: "center" }}
            >
              <label className="control-label">~</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <DatePicker
                value={LAAM_DATE_E ?? ""}
                setValue={setLAAM_DATE_E}
                placeholder="取得日期"
                disabled={true}
              />
            </div>
          </div>
          <div className="grid grid-cols-12 mb-1">
            {/** =======================財產類別======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">資產類別</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <DropDown
                value={KIND ?? null}
                setValue={setKIND}
                type="text"
                placeholder="資產類別"
                data={opData.QL_FPPTYACQM_KIND_MENU ?? []}
                disabled={true}
              />
            </div>
            {/** =======================資產名稱======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 control-title">
              <label className="control-label">資產名稱</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={NA ?? ""}
                setValue={setNA}
                type="text"
                placeholder="資產名稱"
                disabled={true}
              />
            </div>
          </div>
        </MDLayout.panelGridMaster>
        <MDLayout.rightNavBtn>
          <>
            {/* <div
              className={
                "btn-section w-1/9 sm:w-1/9 md:w-1/9 lg:w-1/9 xl:w-1/11"
              }
            >
              <button
                className={"web-btn btn-main"}
                onClick={() => {
                  events.doSave();
                }}
                disabled={(status == KsiEnum.status.browse && !check) || check}
              >
                <FontAwesomeIcon icon={faFloppyDisk} />
                <span className="hidden md:hidden lg:inline">存檔</span> //要自定義做存檔按鈕再說
              </button>
            </div> */}
            <div
              className={
                "btn-section w-1/9 sm:w-1/9 md:w-1/9 lg:w-1/9 xl:w-1/11"
              }
            >
              <button
                className={"web-btn btn-main"}
                onClick={() => {
                  GET_LAAM_ADATE_ANO();
                }}
                disabled={(status !== KsiEnum.status.edit && !check) || check}
              >
                <FontAwesomeIcon icon={faMagnifyingGlass} />
                <span className="hidden md:hidden lg:inline">
                  {check ? "已審核" : "審核"}
                </span>
              </button>
            </div>
          </>
        </MDLayout.rightNavBtn>
        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MDLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_CMP"
              render={({ field: { onChange, value } }) => {
                return (
                  <>
                    <div className="col-span-2 lg:col-span-2 control-title pr-4">
                      <label className={`control-label required-label`}>
                        單位別
                      </label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                      <DropDown
                        value={value ?? ""}
                        setValue={onChange}
                        data={opData.QL_LAST_CMP ?? []}
                      />
                    </div>
                  </>
                );
              }}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_MGKIND"
              rules={{
                required: { value: true, message: "【管理區分】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      管理區分
                    </label>
                  </div>
                  <div className="col-span-2 lg:col-span-2">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={[
                        {
                          DESC: "列管",
                          KEY: "1",
                        },
                        {
                          DESC: "列帳",
                          KEY: "2",
                        },
                      ]}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_CODE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label required-label">
                      取得單號
                    </label>
                  </div>
                  <div className="col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_DATE"
              rules={{
                required: { value: true, message: "【取得日期】不可空白!" },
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
                  <div className="col-span-3">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_RESO"
              rules={{
                required: { value: true, message: "【取得原因】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      取得原因
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={FPPTYACQM_RESO}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_SDATE"
              rules={{
                required: { value: true, message: "【開始使用日】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      開始使用日
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_PASSDATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">憑證日期</label>
                  </div>
                  <div className="col-span-3">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_PASSNO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">憑證號碼</label>
                  </div>
                  <div className="col-span-3">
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
              name="editRow.LAAM_USE_DEPT"
              rules={{
                required: { value: true, message: "【使用部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      使用部門
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQD_UDEPT}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_SUPPLY"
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
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQM_SUPPLY}
                      clearable
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_GET_DEPT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得部門</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQM_DEPT}
                      onChange={() => GET_PNO()}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_GET_ID"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得人員</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQM_PNO}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_KEEP_DEPT"
              rules={{
                required: { value: true, message: "【保管部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      保管部門
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQM_PTDEPT}
                      onChange={() => GET_PTNO()}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_KEEP_ID"
              rules={{
                required: { value: true, message: "【保管人員】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      保管人員
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={ptNoUseRef?.value ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_PLACE"
              rules={{
                required: { value: true, message: "【存放地點】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      存放地點
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQM_SPLC}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_PAY_NO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">傳票號碼</label>
                  </div>
                  <div className="col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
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
              name="editRow.LAAM_TEL"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">分機</label>
                  </div>
                  <div className="col-span-3">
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
              name="editRow.LAAM_UNIT"
              rules={{
                required: { value: true, message: "【單位】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">單位</label>
                  </div>
                  <div className="col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
            {/* <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_KIND"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">財產類別</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_FPPTYACQM_KIND_MENU}
                      disabled
                    />
                  </div>
                </>
              )}
            /> */}
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_KIND"
              rules={{
                required: { value: true, message: "【資產類別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      資產類別
                    </label>
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-8 flex items-center">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQM_GROUP ?? []}
                      onChange={() => GET_DETAIL_FNLKIND()}
                      disabled={status == KsiEnum.status.edit}
                      clearable
                    />
                    {/* QuBtn */}
                    <QuBtn
                      sender="GET_KIND"
                      quModalCallbackedEvent={events.quModalCallbacked}
                      quModalCallbackingEvent={events.quModalCallbacking}
                      quModalingEvent={events.quModaling}
                      // isMultiSelect 如果啟用就是多選
                      btnElement={
                        <button
                          type="button"
                          className="bg-blue-400 h-[36px] px-3 py-2 rounded-r-[3px] border-t-[1px] border-r-[1px] border-b-[1px] border-gray-500 
                          hover:bg-blue-500 hover:border-blue-600"
                        >
                          <FontAwesomeIcon
                            icon={faSearch}
                            className="text-white"
                          ></FontAwesomeIcon>
                        </button>
                      }
                    >
                      <IFAL110Q />
                    </QuBtn>
                  </div>
                </>
              )}
            />
          </div>

          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_NA"
              rules={{
                required: { value: true, message: "【資產名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      資產名稱
                    </label>
                  </div>
                  <div className="col-span-8">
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
              name="editRow.LAAM_SPEC"
              rules={{
                required: { value: true, message: "【型號規格】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      型號規格
                    </label>
                  </div>
                  <div className="col-span-8">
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
              name="editRow.LAAM_MEMO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">資產描述</label>
                  </div>
                  <div className="col-span-8">
                    <textarea
                      value={value ?? ""}
                      onChange={onChange}
                      rows={5}
                      style={{
                        width: "100%",
                        borderRadius: "5px",
                        border: "1px solid #999",
                        resize: "both",
                        padding: "2px 6px",
                      }}
                    ></textarea>
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_BRAND"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">廠牌</label>
                  </div>
                  <div className="col-span-3">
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
              name="editRow.LAAM_SUP"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">維修廠商</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQM_FFIRM}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_GET_AMT"
              rules={{
                required: { value: true, message: "【取得單價】不可為0!" },
                min: 1,
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      取得單價
                    </label>
                  </div>
                  <div className="col-span-3">
                    <Input
                      value={value ?? 0}
                      setValue={onChange}
                      type="number"
                      isThousandedNumber={true}
                    />
                  </div>
                </>
              )}
            />

            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_GET_QTY"
              rules={{
                required: { value: true, message: "【取得數量】不可為0!" },
                min: 1,
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 md:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="required-label control-label">
                      取得數量
                    </label>
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <Input
                      value={value ?? 1}
                      setValue={onChange}
                      type="number"
                      isThousandedNumber={true}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_COST"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得成本</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={() => {}} //動態計算不需要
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
              name="editRow.LAAM_GUNO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-3 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保證書編號</label>
                  </div>
                  <div className="col-span-3">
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
              name="editRow.LAAM_DURUNT"
              rules={{
                required: { value: true, message: "【耐用單位】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 sm:col-span-2 md:col-span-2 control-title items-center">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      耐用單位
                    </label>
                  </div>
                  <div className="col-span-2 sm:col-span-3 md:col-span-2 w-full flex flex-wrap items-center">
                    <RadioGroup
                      items={DURUNTRadio}
                      selectedValue={value}
                      onSelectedValue={onChange}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_DURABLE"
              rules={{
                required: { value: true, message: "【預留殘值】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 md:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      預留殘值
                    </label>
                  </div>
                  <div className="col-span-2 md:col-span-1 w-full flex flex-wrap items-center">
                    <Input
                      value={value ?? 0}
                      setValue={onChange}
                      type="number"
                      isThousandedNumber={true}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-2">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_DEPRE"
              rules={{
                required: { value: true, message: "【折舊狀況】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title mb-2">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      折舊狀況
                    </label>
                  </div>
                  <div className="col-span-2 sm:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={FPPTYACQM_DEPRE}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_GUDATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 control-title mb-2">
                    <ErrorIcon error={error} />
                    <label className="control-label">保修截止日</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_USEFUL_YRS"
              rules={{
                required: { value: true, message: "【耐用年數(年)】不可為0!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 control-title whitespace-nowrap">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      耐用年數(年)
                    </label>
                  </div>
                  <div className="col-span-1 sm:col-span-1">
                    <Input
                      value={value ?? 0}
                      setValue={(val) => {
                        let year = parseFloat(val);

                        // 限制最大值為 999，最小值為 0
                        if (!isNaN(year)) {
                          if (year > 999) {
                            year = 999;
                          } else if (year < 0) {
                            year = 0;
                          }

                          // 計算月份並四捨五入到小數點後一位
                          const months = Math.round(year * 12 * 10) / 10;
                          const currentMonths = masterHookForm.getValues(
                            "editRow.LAAM_USEFUL_MONS"
                          );

                          // 僅在值不同時更新
                          if (currentMonths !== months.toString()) {
                            masterHookForm.setValue(
                              "editRow.LAAM_USEFUL_MONS",
                              months
                            ); // 更新月份欄位
                            masterHookForm.trigger();
                          }
                        } else {
                          masterHookForm.setValue(
                            "editRow.LAAM_USEFUL_MONS",
                            ""
                          ); // 清空月份欄位
                          masterHookForm.trigger();
                        }

                        onChange(year); // 更新年數欄位
                      }}
                      type="number"
                      isFloat={1}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_INVENT"
              rules={{
                required: { value: true, message: "【盤點方式】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      盤點方式
                    </label>
                  </div>
                  <div className="col-span-2 sm:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={FPPTYACQM_INVENT}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_GUMO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保修期間(月)</label>
                  </div>
                  <div className="col-span-1">
                    <Input
                      value={value ?? 0}
                      setValue={(newValue) => {
                        // 將輸入值轉為字串處理
                        let sanitizedValue = newValue.toString();

                        // 檢查是否包含小數點
                        const parts = sanitizedValue.split(".");

                        // 限制整數部分最多三位數
                        if (parts[0].length > 3) {
                          parts[0] = parts[0].slice(0, 3);
                        }

                        // 如果有小數部分，限制小數點後一位
                        if (parts[1]?.length > 1) {
                          parts[1] = parts[1].slice(0, 1);
                        }

                        // 合併處理後的值
                        sanitizedValue = parts.join(".");

                        onChange(sanitizedValue);
                      }}
                      type="number"
                      isFloat={1}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_USEFUL_MONS"
              rules={{
                required: { value: true, message: "【耐用年數(月)】不可為0!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      耐用年數(月)
                    </label>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <Input
                      value={value ?? 0}
                      setValue={(newValue) => {
                        let sanitizedValue = newValue.toString();

                        // 檢查是否包含小數點
                        const parts = sanitizedValue.split(".");

                        // 限制整數部分最多三位數
                        if (parts[0].length > 3) {
                          parts[0] = parts[0].slice(0, 3);
                        }

                        // 如果有小數部分，限制小數點後一位
                        if (parts[1]?.length > 1) {
                          parts[1] = parts[1].slice(0, 1);
                        }

                        sanitizedValue = parts.join(".");

                        const months = parseFloat(sanitizedValue);
                        if (!isNaN(months)) {
                          // 計算年數並四捨五入到小數點後一位
                          const year = Math.round((months / 12) * 10) / 10;
                          const currentYear = masterHookForm.getValues(
                            "editRow.LAAM_USEFUL_YRS"
                          );
                          // 僅在值不同時更新
                          if (currentYear !== year.toString()) {
                            masterHookForm.setValue(
                              "editRow.LAAM_USEFUL_YRS",
                              year
                            ); // 更新年數欄位
                          }
                        } else {
                          masterHookForm.setValue(
                            "editRow.LAAM_USEFUL_YRS",
                            ""
                          ); // 清空年數欄位
                        }
                        onChange(sanitizedValue); // 更新月份欄位
                      }}
                      type="number"
                      isFloat={1}
                    />
                  </div>
                </>
              )}
            />
          </div>

          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_ADATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">審核日期</label>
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
              name="editRow.LAAM_ANO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">審核人員</label>
                  </div>
                  <div className="col-span-1">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="input"
                      disabled
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAAM_BDATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">過帳日期</label>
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
              name="editRow.LAAM_BNO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">過帳人員</label>
                  </div>
                  <div className="col-span-1">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      disabled
                    />
                  </div>
                </>
              )}
            />
          </div>

          <div>
            <div className="gridDetailToolbar mt-5 mb-0 flex items-center">
              <div className="btn-group btn-group-sm">
                <button
                  type="button"
                  id="btnIns_D1"
                  className="btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2 !mr-1"
                  onClick={handleAddRows}
                >
                  <FontAwesomeIcon icon={faRectangleList} />
                  產生明細
                </button>
              </div>
            </div>
            <div className="gridDetailPanel ">
              <Controller
                control={masterHookForm.control}
                name="detailsData0"
                render={({ field: { value } }) => (
                  <DataTable
                    columns={gridDetails[0].columnDefs}
                    value={value}
                    scrollable
                    scrollHeight={"600px"}
                    selectable
                    selectionMode="checkbox"
                    onSelectionChange={onDetailsSelectionChange}
                    selection={detailSelections}
                    resizableColumns
                  />
                )}
              />
            </div>
          </div>
        </MDLayout.panelMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MDLayout.panelSearch>
          <div className=" w-[600px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="searchData.LAAM_CMP"
                rules={{
                  required: { value: true, message: "【單位別】不可空白!" },
                }}
                render={({ field: { onChange, value } }) => {
                  return (
                    <>
                      <div className="col-span-4 control-title">
                        <label className="control-label required-label">
                          單位別
                        </label>
                      </div>
                      <div className="col-span-6">
                        <DropDown
                          value={value ?? ""}
                          setValue={onChange}
                          data={opData?.QL_LAST_CMP ?? []}
                        />
                      </div>
                    </>
                  );
                }}
              />
            </div>
            <div className="grid grid-cols-12 mb-1">
              <div className="col-span-4 control-title">
                <label className="control-label required-label">取得日期</label>
              </div>
              <div className="col-span-6 grid grid-cols-12">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.LAAM_DATE_B"
                  rules={{
                    required: { value: true, message: "取得日期起不可空白!" },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LAAM_DATE_E") &&
                          value >
                            searchHookForm.getValues("searchData.LAAM_DATE_E")
                        ) {
                          return "取得日期起不可大於迄";
                        }
                        return true;
                      },
                    },
                  }}
                  render={({ field: { onChange, value } }) => {
                    return (
                      <>
                        <div className="col-span-5">
                          <DatePicker value={value ?? ""} setValue={onChange} />
                        </div>
                      </>
                    );
                  }}
                />
                <Controller
                  control={searchHookForm.control}
                  name="searchData.LAAM_DATE_E"
                  rules={{
                    required: { value: true, message: "取得日期迄不可空白!" },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LAAM_DATE_B") &&
                          value <
                            searchHookForm.getValues("searchData.LAAM_DATE_B")
                        ) {
                          return "取得日期迄不可小於起";
                        }
                        return true;
                      },
                    },
                  }}
                  render={({ field: { onChange, value } }) => {
                    return (
                      <>
                        <div className="col-span-2 flex justify-center control-title">
                          <label className="control-label">~</label>
                        </div>
                        <div className="col-span-5">
                          <DatePicker value={value ?? ""} setValue={onChange} />
                        </div>
                      </>
                    );
                  }}
                />
              </div>
            </div>
            <Controller
              control={searchHookForm.control}
              name="searchData.LAAM_KIND"
              render={({ field: { onChange, value } }) => {
                return (
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 control-title">
                      <label className="control-label">資產類別</label>
                    </div>
                    <div className="col-span-6">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData?.QL_FPPTYACQM_KIND_MENU ?? []}
                        clearable
                      />
                    </div>
                  </div>
                );
              }}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.LAAM_NA"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">資產名稱</label>
                  </div>
                  <div className="col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled={status === KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.LAAM_CODE"
              render={({ field: { onChange, value } }) => {
                return (
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 control-title">
                      <label className="control-label">取得單號</label>
                    </div>
                    <div className="col-span-6">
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
            <Controller
              control={searchHookForm.control}
              name="searchData.LAAM_BILLTYPE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">單據狀態</label>
                  </div>
                  <div className="col-span-6 flex flex-wrap items-center">
                    <RadioGroup
                      items={typeRadio}
                      selectedValue={value}
                      onSelectedValue={onChange}
                    />
                  </div>
                </div>
              )}
            />
          </div>
        </MDLayout.panelSearch>
      </MDLayout>
    </>
  );
};

export default Index;
