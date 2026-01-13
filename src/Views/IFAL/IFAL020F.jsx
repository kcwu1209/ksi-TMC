/**
 * 程式名稱：7.1.2 資產減少作業
 * 系統代號：IFAL020F
 * 作    者：湯雅筑
 * 日    期：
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
import RadioGroup from "../../Component/Radio";
import Input from "../../Component/Input";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { DatePicker } from "../../Component/Calendar";
import DataTable from "../../Component/Datatable";
import { QuBtn } from "../../Component/QuModal";
import NavButton from "../../Component/NavButton";
//import IFAS250F from "../IFAS/IFAS250F";
import {
  _doDelMutiDetailRow,
  _doInsDetailRow,
  _doGetMultiRow,
} from "../../Layout/mylib";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMinus,
  faMagnifyingGlass,
  faPen,
} from "@fortawesome/free-solid-svg-icons";
import IFAL120Q from "./IFAL120Q";
import e from "cors";

const option_LARM_RESO = [
  { KEY: "1", DESC: "91.出售" },
  { KEY: "2", DESC: "92.報廢" },
  { KEY: "3", DESC: "93.贈出" },
  { KEY: "4", DESC: "94.盤虧" },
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
  const progNo = "IFAL020F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "LARM_CODE",
      width: "200px",
      header: "減少單號",
    },
    {
      field: "LARM_RESO",
      width: "150px",
      header: "減少原因",
    },
    {
      field: "LARM_DATE",
      width: "150px",
      header: "減少日期",
    },
    {
      field: "LARM_VCHRNO1",
      width: "150px",
      header: "製票號碼1",
    },
    {
      field: "LARM_PAY_NO1",
      width: "150px",
      header: "傳票號碼1",
    },
    {
      field: "LARM_VCHRNO2",
      width: "150px",
      header: "製票號碼2",
    },
    {
      field: "LARM_PAY_NO2",
      width: "150px",
      header: "傳票號碼2",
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
  const [LARM_DATE_E, setLARM_DATE_E] = useState("");
  const [LARM_DATE_S, setLARM_DATE_S] = useState("");
  // 單位別
  const [CMP, setCMP] = useState("");
  const check = masterHookForm.watch("editRow.LARM_ADATE");
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  const btnTypes = check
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
    inited: () => {
      searchHookForm.setValue("searchData.LARM_BILLTYPE", "0");
    },
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: (a_arg) => {
      var Errmsg = "";
      if (isEmpty(searchHookForm.getValues("searchData.LARM_CMP"))) {
        Errmsg += "單位別不可空白!</br>";
      }
      if (
        !isEmpty(searchHookForm.getValues("searchData.LARM_DATE_S")) &&
        !isEmpty(searchHookForm.getValues("searchData.LARM_DATE_E"))
      ) {
        if (
          parseInt(searchHookForm.getValues("searchData.LARM_DATE_E")) <
          parseInt(searchHookForm.getValues("searchData.LARM_DATE_S"))
        ) {
          Errmsg += "日期(迄)不可小於日期(起)!</br>";
        }
      } else {
        Errmsg += "減少日期不可空白!</br>";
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
      setCMP(searchData?.LARM_CMP);
      setLARM_DATE_E(searchData?.LARM_DATE_E);
      setLARM_DATE_S(searchData?.LARM_DATE_S);

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
      //按鈕鎖定
      // setFLAG(a_arg.masterData.length > 0 ? a_arg.masterData[0]["FLAG"] : "");
    },
    inserted: () => {
      masterHookForm.setValue("editRow.LARM_DATE", formattedDate);
      masterHookForm.setValue("editRow.LARM_CMP", searchData.LARM_CMP);
      masterHookForm.trigger();
    },
    posting: () => {},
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
    quModaling: (a_arg) => {
      if (a_arg.sender == "GET_NO".toUpperCase()) {
        a_arg.oldRow = {};
        a_arg.oldRow.LAST_CMP = masterHookForm.getValues("editRow.LARM_CMP");
      }
    },
    quModalCallbacked: (a_arg) => {
      if (
        a_arg.dst &&
        typeof a_arg.dst === "string" &&
        a_arg.dst == "GET_NO".toUpperCase()
      ) {
        let rowIdx = Array.isArray(detailsData0) ? detailsData0.length : 0;
        a_arg.rows.forEach((row) => {
          _doInsDetailRow(
            0,
            status,
            gridDetails,
            events.detailInsertingEvent,
            events.detailInsertedEvent,
            (dataIndex, l_newRow) => {
              details0DataHook.append(l_newRow);
            },
            null,
            detailsData0,
            details
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LARD_SEQ`,
            rowIdx + 1
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LARD_NO`,
            row.LAST_NO
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LARD_YYYYMM`,
            row.LAST_YYYYMM //給上隱藏的年月
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LARD_NA`,
            row.LAST_NA
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LARD_RE_AMT`,
            row.LARD_RE_AMT
          );
          rowIdx++;
        });
      }
    },
    goBack: () => {},
  };

  addDetails(
    gridDetails,
    true, //明細選取(控制按鈕顯示或隱藏)
    false, //明細複製(控制按鈕顯示或隱藏)
    true, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "LARD_SEQ",
        width: "70px",
        header: "序號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.LARD_SEQ}
              name={`detailsData0.[${rowIdx}].LARD_SEQ`}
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
                        disabled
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
        field: "LARD_NO",
        width: "250px",
        header: "資產編號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.LARD_NO}
              name={`detailsData0.[${rowIdx}].LARD_NO`}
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
                        // disabled={status == KsiEnum.status.edit}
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
        field: "LARD_NA",
        width: "250px",
        header: "資產名稱",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.LARD_NA}
              name={`detailsData0.[${rowIdx}].LARD_NA`}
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
                        // disabled={status == KsiEnum.status.edit}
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
        field: "LARD_RE_AMT",
        width: "250px",
        header: "減少金額",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.LARD_RE_AMT}
              name={`detailsData0.[${rowIdx}].LARD_RE_AMT`}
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
                        // disabled={status == KsiEnum.status.edit}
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

  /**
   * 取得「審核時間」特定查詢
   */
  const GET_LARM_ADATE_ANO = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_LARM__ADATE_ANO";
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
                "editRow.LARM_ADATE",
                queryResult.rtn_Row.LARM_ADATE
              );
              masterHookForm.setValue(
                "editRow.LARM_ANO",
                queryResult.rtn_Row.LARM_ANO
              );
              events.doSave();
            }
          });
      })
      .catch((error) => {
        console.error("取得審核時間失敗:", error);
      });
  };

  return (
    <>
      <MDLayout
        title={`資產減少作業(IFAL020F)`}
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
        {/* <MDLayout.rightNavBtn>
          <NavButton text={"轉置傳票"} icon={faPen} func={() => {}} />
        </MDLayout.rightNavBtn> */}
        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MDLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-3">
            {/** =======================單位別======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">單位別</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2">
              <DropDown
                value={CMP ?? ""}
                setValue={setCMP}
                placeholder="單位別"
                data={opData.QL_LAST_CMP ?? []}
                disabled={true}
              />
            </div>
            {/** =======================減少日期======================= */}
            <div className="col-span-3 xl:col-span-1 control-title">
              <label className="control-label">減少日期</label>
            </div>
            <div className="col-span-4 xl:col-span-2">
              <DatePicker
                value={LARM_DATE_S ?? ""}
                setValue={setLARM_DATE_S}
                placeholder="減少日期"
                disabled={true}
              />
            </div>
            <div
              className="col-span-1 control-title"
              style={{ textAlign: "center" }}
            >
              <label className="control-label">~</label>
            </div>
            <div className="col-span-4 xl:col-span-2">
              <DatePicker
                value={LARM_DATE_E ?? ""}
                setValue={setLARM_DATE_E}
                placeholder="減少日期"
                disabled={true}
              />
            </div>
          </div>
        </MDLayout.panelGridMaster>
        <MDLayout.rightNavBtn>
          <div
            className={"btn-section w-1/9 sm:w-1/9 md:w-1/9 lg:w-1/9 xl:w-1/11"}
          >
            <button
              className={"web-btn btn-main"}
              onClick={() => {
                GET_LARM_ADATE_ANO();
              }}
              disabled={(status !== KsiEnum.status.edit && !check) || check}
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} />
              <span className="hidden md:hidden lg:inline">
                {check ? "已審核" : "審核"}
              </span>
            </button>
          </div>
        </MDLayout.rightNavBtn>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MDLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_CMP"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-2 sm:col-span-3 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      單位別
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.QL_LAST_CMP ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_CODE"
              rules={{
                required: { value: false, message: "【減少單號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      減少單號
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
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_DATE"
              rules={{
                required: {
                  value: true,
                  message: "【減少日期】不可空白!",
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
                      減少日期
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_RESO"
              defaultValue={option_LARM_RESO[0].KEY}
              rules={{
                required: {
                  value: true,
                  message: "【減少原因】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      減少原因
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={option_LARM_RESO ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/* <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_PASSDATE"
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
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      locale={"tw"}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_PASSNO"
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
          </div> */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_DEPT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">承辦部門</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQD_UDEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_PNO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">承辦人員</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQM_SUPPLY ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>

          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_PAY_NO1"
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
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_PAY_NO2"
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
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LARM_MEMO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label
                      htmlFor="editRow.LARM_MEMO"
                      className="control-label"
                    >
                      備註說明
                    </label>
                  </div>
                  <div className="col-span-9">
                    <textarea
                      value={!value ? "" : value}
                      onChange={onChange}
                      rows={5}
                      style={{
                        width: "100%",
                        borderRadius: "5px",
                        border: "1px solid #999",
                        resize: "both",
                        padding: "5px", // 增加內邊距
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
              name="editRow.LARM_ADATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">審核日期</label>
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
              name="editRow.LARM_ANO"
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
              name="editRow.LARM_BDATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">過帳日期</label>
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
              name="editRow.LARM_BNO"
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
                sender={"GET_NO"}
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
              >
                <IFAL120Q />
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
                  value={detailsData0}
                  scrollable
                  scrollHeight={"450px"}
                  paginator={false}
                  selectable
                  selectionMode="checkbox"
                  onSelectionChange={onDetailsSelectionChange(0)} // 修改這一行
                  selection={detailSelections}
                  resizableColumns
                  events={gridDetails[0].events} //新增後讓捲軸跳動
                />
              )}
            />
          </div>
        </MDLayout.panelMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MDLayout.panelSearch>
          <div className="w-[200px] md:w-[500px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="searchData.LARM_CMP"
                rules={{
                  required: { value: true, message: "單位別不可空白!" },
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
            <div className="grid grid-cols-12">
              <div className="col-span-4 control-title">
                <label className="control-label required-label">減少日期</label>
              </div>
              <div className="col-span-6 grid grid-cols-12">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.LARM_DATE_S"
                  rules={{
                    required: {
                      value: true,
                      message: "【減少日期(起)】不可空白!",
                    },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LARM_DATE_E") &&
                          value >
                            searchHookForm.getValues("searchData.LARM_DATE_E")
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
                  name="searchData.LARM_DATE_E"
                  rules={{
                    required: {
                      value: true,
                      message: "【減少日期(迄)】不可空白!",
                    },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LARM_DATE_S") &&
                          value <
                            searchHookForm.getValues("searchData.LARM_DATE_S")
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
              <Controller
                control={searchHookForm.control}
                name="searchData.LARM_BILLTYPE"
                render={({ field: { onChange, value } }) => {
                  return (
                    <>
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
                    </>
                  );
                }}
              />
            </div>
          </div>
        </MDLayout.panelSearch>
      </MDLayout>
    </>
  );
};

export default Index;
