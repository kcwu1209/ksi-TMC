/**
 * 程式名稱：7.1.3 資產移轉作業
 * 系統代號：IFAL030F
 * 作    者：張俊寓
 * 日    期：2025-02-04
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useCallback, useEffect, useState } from "react";
// Layout
import MDLayout from "../../Layout/MD_Layout";
// common
import swal from "../../Common/SweetAlert";
import { doQuOther } from "../../Common/Const";
import { KsiEnum } from "../../Common/Config";
import {
  newDeltaQuOther,
  setNewRowId,
  copyValueWithExec,
} from "../../assets/js/common";
import { addDetails, isEmpty, nvl } from "../../Common/Function";
// component
import DropDown from "../../Component/DropDown";
import Input from "../../Component/Input";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { DatePicker } from "../../Component/Calendar";
import DataTable from "../../Component/Datatable";
import { QuBtn } from "../../Component/QuModal";
import NavButton from "../../Component/NavButton";
//import IFAS250F from "../IFAS/IFAS250F";
import { _doDelMutiDetailRow } from "../../Layout/mylib";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMinus,
  faMagnifyingGlass,
  faPen,
} from "@fortawesome/free-solid-svg-icons";
import IFAL110Q from "./IFAL110Q";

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

const option_FPPTYREDM_RESO = [
  { KEY: "1", DESC: "1.出售" },
  { KEY: "2", DESC: "2.報廢" },
  { KEY: "3", DESC: "3.移出" },
  { KEY: "4", DESC: "4.盤虧" },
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
  const progNo = "IFAL010F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "LSFTM_CODE",
      width: "100px",
      header: "移轉單號",
    },
    {
      field: "LSFTM_DATE",
      width: "120px",
      header: "移入日期",
      // itemTemplate: (rawData) => {
      //   let year = rawData.FPPTYACQM_DATE.slice(0, 3);
      //   let month = rawData.FPPTYACQM_DATE.slice(3, 5);
      //   let day = rawData.FPPTYACQM_DATE.slice(5, 7);
      //   return `${year}/${month}/${day}`;
      // },
    },
    {
      field: "LSFTM_VCHRNO1",
      width: "120px",
      header: "製票號碼1",
    },
    {
      field: "LSFTM_VCHRNO2",
      width: "120px",
      header: "製票號碼2",
    },
    {
      field: "LSFTM_PAY_NO1",
      width: "120px",
      header: "傳票號碼1",
    },
    {
      field: "LSFTM_PAY_NO2",
      width: "120px",
      header: "傳票號碼2",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11];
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
  // const [FLAG, setFLAG] = useState("");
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
  const [LSFTM_DATE, setLSFTM_DATE] = useState("");
  // 財產類別
  // const [KIND, setKIND] = useState("");
  // 資產名稱
  // const [NA, setNA] = useState("");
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

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      setFUND(a_arg.searchData.FPPTYACQM_FUND);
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
      // setKIND(
      //   FPPTYACQM_KIND_MENU.find(
      //     (item) => item.KEY === searchData.FPPTYACQM_KIND
      //   )?.DESC
      // );
      setLSFTM_DATE(searchData?.LSFTM_DATE);
      // setNA(searchData?.FPPTYACQM_NA);

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
      //按鈕鎖定
      // setFLAG(a_arg.masterData.length > 0 ? a_arg.masterData[0]["FLAG"] : "");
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
      masterHookForm.setValue("editRow.FPPTYREDM_DEPT", "04");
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
      masterHookForm.setValue("editRow.FPPTYREDM_PNO", "");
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
        // masterHookForm.setValue("editRow.FPPTYACQM_CODE", result.CODE);
        // masterHookForm.trigger();

        // fetchDetails(1);
        masterHookForm.setValue("editRow.FPPTYACQM_CODE", result.CODE, {
          shouldValidate: true,
        });
      });
    },
    posting: () => {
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
    quModalCallbacked: (a_arg) => {
      a_arg.rows.forEach((rowData, i) => {
        let l_newRow = details[0].emptyRow;
        let l_noCopyField = nvl(details[0].noCopyField, []);
        l_noCopyField = l_noCopyField.concat([
          "ROWSEQ_O",
          "ROWSEQ",
          "UPD_NO",
          "UPD_DATE",
          "CRT_NO",
          "CRT_DATE",
        ]);
        copyValueWithExec(l_newRow, rowData, l_noCopyField);

        setNewRowId(l_newRow, masterHookForm.getValues(`detailsData0`));

        details0DataHook.append(l_newRow);
      });
    },
  };

  addDetails(
    gridDetails,
    true, //明細選取(控制按鈕顯示或隱藏)
    false, //明細複製(控制按鈕顯示或隱藏)
    true, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "LSFTD_CMP",
        width: "100px",
        header: "單位",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].LSFTD_CMP`}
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
        field: "LSFTD_CODE",
        width: "80px",
        header: "移轉單號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].LSFTD_CODE`}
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
        field: "LSFTD_DATE",
        width: "120px",
        header: "移入日期",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].LSFTD_DATE`}
              // rules={{
              //   required: {
              //     value: true,
              //     message: "【取得日期】不可空白!",
              //   },
              // }}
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
        field: "LSFTD_NO",
        width: "100px",
        header: "資產編號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].LSFTD_NO`}
              // rules={{
              //   required: {
              //     value: false,
              //     message: "【量值選擇】不可空白!",
              //   },
              // }}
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
        field: "LSFTD_SEQ",
        width: "70px",
        header: "資產序號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].LSFTD_SEQ`}
              // rules={{
              //   required: { value: true, message: "【改良或修理】不可空白!" },
              // }}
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
      l_delta.oldRow["UDEPT"] = editRow.FPPTYREDM_DEPT;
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
          l_delta.oldRow["UDEPT"] = editRow.FPPTYREDM_DEPT;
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
        title={`資產移轉作業(IFAL030F)`}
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
        <MDLayout.rightNavBtn>
          <NavButton text={"轉製傳票"} icon={faPen} func={() => {}} />
        </MDLayout.rightNavBtn>
        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MDLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-3">
            <div className="col-span-3 xl:col-span-1 control-title">
              <label className="control-label">移入日期</label>
            </div>
            <div className="col-span-4 xl:col-span-2">
              <Input
                value={LSFTM_DATE ?? ""}
                setValue={setLSFTM_DATE}
                type="text"
                placeholder="移入日期"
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
              name="editRow.LSFTM_CODE"
              rules={{
                required: { value: true, message: "【移轉單號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      移轉單號
                    </label>
                  </div>
                  <div className="col-span-3">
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
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LSFTM_DATE"
              rules={{
                required: {
                  value: true,
                  message: "【移入日期】不可空白!",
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
                      移入日期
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
              name="editRow.LSFTM_PAY_NO1"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">傳票號碼1</label>
                  </div>
                  <div className="col-span-3">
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
              name="editRow.LSFTM_PAY_NO2"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">傳票號碼2</label>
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

          <div className="grid grid-cols-12 mb-1"></div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LSFTM_MEMO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label
                      htmlFor="editRow.FPPTYREDM_MEMO"
                      className="control-label"
                    >
                      備註說明
                    </label>
                  </div>
                  <div className="col-span-10">
                    <textarea
                      id="editRow.FPPTYREDM_MEMO"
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
          <div className="gridDetailToolbar">
            <div className="btn-group btn-group-sm">
              <button
                type="button"
                id="btnDel_D1"
                className="btn btn-secondary bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2"
                onClick={() => {
                  _doDelMutiDetailRow(
                    0,
                    status,
                    events.multiDetailDeletingEvent,
                    events.multiDetailDeletedEvent,
                    detailTableSelections,
                    setDetailSelections,
                    detailsData0,
                    details0DataHook.remove
                  );
                }}
              >
                <FontAwesomeIcon icon={faMinus} />
                刪除
              </button>
              <QuBtn
                sender={"BTNINSMD0"}
                quModalCallbackedEvent={events.quModalCallbacked}
                quModalCallbackingEvent={events.quModalCallbacking}
                quModalingEvent={events.quModaling}
                btnElement={
                  <button
                    type="button"
                    className="btn btn-secondary bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2"
                  >
                    <FontAwesomeIcon icon={faMagnifyingGlass} />
                    資產查詢
                  </button>
                }
                isMultiSelect={true}
                isAutoSearch={true}
              >
                <IFAL110Q />
              </QuBtn>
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
          <div className="w-[500px] lg:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.LSFTM_DATE"
              render={({ field: { onChange, value } }) => {
                return (
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 lg:col-span-5 control-title">
                      <label className={`control-label required-label`}>
                        移入日期
                      </label>
                    </div>
                    <div className="col-span-4 lg:col-span-4">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled={status == KsiEnum.status.edit}
                        maxLength={5}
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
