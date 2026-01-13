/**
 * 程式名稱：7.1.12 資產移轉暨變更作業
 * 系統代號：IFAL120F
 * 作    者：陳鉦
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useEffect } from "react";
import MDLayout from "../../Layout/MD_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { addDetails } from "../../Common/Function";
import { KsiEnum } from "../../Common/Config";
import DataTable from "../../Component/Datatable";
import { isEmpty } from "../../Common/Function";
import RadioGroup from "../../Component/Radio";
import {
  faPlus,
  faMinus,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { _doDelMutiDetailRow } from "../../Layout/mylib";
import DropDown from "../../Component/DropDown";
import { DatePicker } from "../../Component/Calendar";
import IFAL120Q from "./IFAL120Q";
import { QuBtn } from "../../Component/QuModal";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuOther } from "../../Common/Const";
const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAL120F";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "LCM_ID",
      width: "100px",
      header: "單位",
    },
    {
      field: "LCM_BILLNO",
      width: "300px",
      header: "異動單號",
    },
    {
      field: "LCM_DEPT",
      width: "300px",
      header: "申請部門",
    },
    {
      field: "LCM_PERSON_NO",
      width: "150px",
      header: "申請人",
    },
  ];

  // (選) 目前opData 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status  set方法必須傳入MDLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (必) 目前選中的RowData  set方法必須傳入MDLayout setSelection props
  const [selection, setSelection] = useState({});
  //(必要) hookform
  const masterHookForm = useForm();
  //(必要) hookform
  const searchHookForm = useForm();
  const editRow = masterHookForm.getValues("editRow");
  const searchData = searchHookForm.getValues("searchData");
  const [details, setDetails] = useState([]);
  //單位
  const [CMP, setCMP] = useState("");
  //審核
  const check = masterHookForm.watch("editRow.LCM_ADATE");
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //審核後隱藏存檔跟刪除按鈕
  const btnTypes = masterHookForm.watch("editRow.LCM_ADATE")
    ? [0, 1, 2, 3, 4, 5, 11]
    : [0, 1, 2, 3, 4, 5, 9, 8, 11];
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
  const _doInsDetailRow = (
    index,
    status,
    gridDetails,
    detailInsertingEvent,
    detailInsertedEvent,
    appendFunc,
    data,
    detailsData
  ) => {
    // 獲取當前明细筆數
    const newRowIdx = detailsData?.length;
    // 調用 detailInsertingEvent 獲取新行的 ITEMNO
    const newItemNo = detailInsertingEvent({ index });
    // 初始化新行數據
    const l_newRow = { ITEMNO: newItemNo }; // 添加设置 ITEMNO
    // 插入新行
    appendFunc(newRowIdx, l_newRow);

    // 调用 detailInsertedEvent (如果有必要)
    if (detailInsertedEvent) {
      detailInsertedEvent({ index }, newRowIdx);
    }
  };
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
  //(必) 明細資料的watch
  const detailsData0 = masterHookForm.watch("detailsData0");
  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {
      searchHookForm.setValue("searchData.LCM_BILLTYPE", "0");
    },
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */

    searching: (a_arg) => {
      var Errmsg = "";
      if (isEmpty(searchHookForm.getValues("searchData.LCM_CMP"))) {
        Errmsg += "單位別不可空白!</br>";
      }
      if (
        !isEmpty(searchHookForm.getValues("searchData.LCM_DATE_S")) &&
        !isEmpty(searchHookForm.getValues("searchData.LCM_DATE_E"))
      ) {
        if (
          parseInt(searchHookForm.getValues("searchData.LCM_DATE_E")) <
          parseInt(searchHookForm.getValues("searchData.LCM_DATE_S"))
        ) {
          Errmsg += "日期(迄)不可小於日期(起)!</br>";
        }
      } else {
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
    searched: () => {
      setCMP(searchData.LCM_CMP);
    },
    searched_error: () => {},
    inserted: () => {
      masterHookForm.setValue("editRow.LCM_BILL_DATE", formattedDate);
      masterHookForm.setValue("editRow.LCM_CMP", searchData.LCM_CMP);
    },
    posting: () => {},
    posted: () => {},
    posted_error: () => {},
    deleting: () => {},
    deleted: () => {},
    copying: () => {},
    copyed: () => {},
    printing: () => {},
    expXLSing: () => {},
    expXLSing_error: () => {},
    detailInsertedEvent: () => {},
    detailInsertingEvent: () => {},
    detailCopyedEvent: () => {},
    detailCopyingEvent: () => {},
    multiDetailDeletingEvent: () => {},
    multiDetailDeletedEvent: () => {},
    detailDeletingEvent: () => {},
    detailDeletedEvent: () => {},
    quModaling: (a_arg) => {
      if (a_arg.sender == "GET_NO".toUpperCase()) {
        a_arg.oldRow = {};
        a_arg.oldRow.LAST_CMP = masterHookForm.getValues("editRow.LCM_CMP");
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
            `detailsData0.[${rowIdx}].LCD_YYYYMM`,
            row.LAST_YYYYMM
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LCD_AST_NO`,
            row.LAST_NO
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LCD_NA`,
            row.LAST_NA
          );

          masterHookForm.setValue(`detailsData0.[${rowIdx}].LCD_TRN_REA`, "");
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LCD_USE_DEPT_O`,
            row.LAST_USE_DEPT
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LCD_KEEP_DEPT_O`,
            row.LAST_KEEP_DEPT
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LCD_KEEP_ID_O`,
            row.LAST_KEEP_ID
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LCD_LOCATION_O`,
            row.LAST_LOCATION
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LCD_PLACE_O`,
            row.LAST_PLACE
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LCD_USE_DEPT_N`,
            ""
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LCD_KEEP_DEPT_N`,
            ""
          );
          masterHookForm.setValue(`detailsData0.[${rowIdx}].LCD_KEEP_ID_N`, "");
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LCD_LOCATION_N`,
            ""
          );
          masterHookForm.setValue(`detailsData0.[${rowIdx}].LCD_PLACE_N`, "");
          rowIdx++;
        });
      }
    },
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
                "editRow.LCM_ADATE",
                queryResult.rtn_Row.LCM_ADATE
              );
              masterHookForm.setValue(
                "editRow.LCM_ANO",
                queryResult.rtn_Row.LCM_ANO
              );
              events.doSave();
            }
          });
      })
      .catch((error) => {
        console.error("取得審核時間失敗:", error);
      });
  };

  //設定gridDetails中第一個gridDetail的欄位與是否要有特定的功能按鈕，目前有"選取"、"複製"、"刪除""
  addDetails(
    gridDetails,
    true,
    false,
    true,
    [
      {
        field: "LCD_YYYYMM",
        width: "100px",
        header: "年月",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_YYYYMM}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].LCD_YYYYMM`}
              rules={{
                required: { value: true, message: "【年月】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12">
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled
                    />
                  </div>
                </div>
              )}
            />
          );
        },
      },
      {
        field: "LCD_AST_NO",
        width: "200px",
        header: "資產編號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_AST_NO}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].LCD_AST_NO`}
              rules={{
                required: { value: true, message: "【資產編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12">
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      // disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
          );
        },
      },
      {
        field: "LCD_NA",
        width: "200px",
        header: "資產名稱",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_NA}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].LCD_NA`}
              rules={{
                required: { value: true, message: "【資產名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12">
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      // disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
          );
        },
      },
      {
        field: "LCD_TRN_REA",
        width: "120px",
        header: "異動原因",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_TRN_REA}
              control={masterHookForm.control}
              name={`detailsData0[${rowIdx}].LCD_TRN_REA`}
              rules={{
                required: { value: false, message: "【異動原因】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12">
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </div>
              )}
            />
          );
        },
      },
      {
        field: "LCD_USE_DEPT_O",
        width: "200px",
        header: "原使用部門",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_USE_DEPT_O}
              name={`detailsData0[${rowIdx}].LCD_USE_DEPT_O`}
              rules={{
                required: {
                  value: false,
                  message: "【原使用部門】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_GET_DEPT_PLC_OLD}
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
        field: "LCD_KEEP_DEPT_O",
        width: "200px",
        header: "原保管部門",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_KEEP_DEPT_O}
              name={`detailsData0[${rowIdx}].LCD_KEEP_DEPT_O`}
              rules={{
                required: {
                  value: false,
                  message: "【原保管部門】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_GET_DEPT_PLC_OLD}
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
        field: "LCD_KEEP_ID_O",
        width: "200px",
        header: "原保管人",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_KEEP_ID_O}
              name={`detailsData0[${rowIdx}].LCD_KEEP_ID_O`}
              rules={{
                required: { value: false, message: "【原保管人】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_GET_ASSET_PERSONDL_OLD}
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
        field: "LCD_LOCATION_O",
        width: "200px",
        header: "原存放地點",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_LOCATION_O}
              name={`detailsData0[${rowIdx}].LCD_LOCATION_O`}
              rules={{
                required: { value: false, message: "【原存放地點】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_GET_ASSET_DL_OLD1}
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
        field: "LCD_PLACE_O",
        width: "200px",
        header: "原存放位置",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_PLACE_O}
              name={`detailsData0[${rowIdx}].LCD_PLACE_O`}
              rules={{
                required: { value: false, message: "【原存放位置】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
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
        field: "LCD_USE_DEPT_N",
        width: "200px",
        header: "新使用部門",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_USE_DEPT_N}
              name={`detailsData0[${rowIdx}].LCD_USE_DEPT_N`}
              rules={{
                required: { value: false, message: "【新使用部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_GET_DEPT_PLC_NEW}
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
        field: "LCD_KEEP_DEPT_N",
        width: "200px",
        header: "新保管部門",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_KEEP_DEPT_N}
              name={`detailsData0[${rowIdx}].LCD_KEEP_DEPT_N`}
              rules={{
                required: { value: false, message: "【新保管部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_GET_DEPT_PLC_NEW}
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
        field: "LCD_KEEP_ID_N",
        width: "200px",
        header: "新保管人",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_KEEP_ID_N}
              name={`detailsData0[${rowIdx}].LCD_KEEP_ID_N`}
              rules={{
                required: { value: false, message: "【新保管人】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_GET_ASSET_PERSONDL_NEW}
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
        field: "LCD_LOCATION_N",
        width: "200px",
        header: "新存放地點",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_LOCATION_N}
              name={`detailsData0[${rowIdx}].LCD_LOCATION_N`}
              rules={{
                required: { value: false, message: "【新存放地點】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_GET_ASSET_DL_NEW1}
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
        field: "LCD_PLACE_N",
        width: "200px",
        header: "新存放位置",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_PLACE_N}
              name={`detailsData0[${rowIdx}].LCD_PLACE_N`}
              rules={{
                required: { value: false, message: "【新存放位置】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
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
      {
        field: "LCD_C_ACNTNO",
        width: "200px",
        header: "費用科目",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.LCD_C_ACNTNO}
              name={`detailsData0[${rowIdx}].LCD_C_ACNTNO`}
              rules={{
                required: { value: false, message: "【費用科目】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value ?? ""}
                        setValue={onChange}
                        data={opData.C_ACNTNO ?? []}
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
  //(選)如果有選擇資料的功能，必須要宣告下面2行
  const [detailSelections, setDetailSelections] = useState([]);
  const onDetailsSelectionChange = (selections) => {
    setDetailSelections([...selections]);
  };
  // #endregion
  return (
    <>
      <MDLayout
        title={` 資產移轉暨變更作業(IFAL120F)`}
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

        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MDLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-3">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">單位別</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-2">
              <DropDown
                value={CMP ?? ""}
                setValue={setCMP}
                data={opData?.DL_FUND_USER_ALL ?? []}
                disabled
              />
            </div>
          </div>
        </MDLayout.panelGridMaster>

        <MDLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LCM_CMP"
              rules={{
                required: { value: false, message: "【單位別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      單位別
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-2">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FUND_USER_ALL}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LCM_BILLNO"
              rules={{
                required: { value: false, message: "【異動單號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      異動單號
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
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
              name="editRow.LCM_BILL_DATE"
              rules={{
                required: { value: false, message: "【單據日期】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label`}>單據日期</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-1">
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
              name="editRow.LCM_DEPT"
              rules={{
                required: { value: false, message: "【申請部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label`}>申請部門</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-2">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_GET_DEPT_PLC}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LCM_PERSON_NO"
              rules={{
                required: { value: false, message: "【申請人】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <label className={`control-label `}>申請人</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_GET_ASSET_PERSONAL1}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LCM_REM"
              rules={{
                maxLength: { value: 1000, message: "超過1000字" },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-2 control-title">
                    <label className={`control-label`}>備註</label>
                  </div>
                  <div className="col-span-5 sm:col-span-5 md:col-span-5 lg:col-span-5 xl:col-span-7">
                    {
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
                    }
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LCM_ADATE"
              rules={{
                required: { value: false, message: "【審核日期】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label`}>審核日期</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-1">
                    <DatePicker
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
              name="editRow.LCM_ANO"
              rules={{
                required: { value: false, message: "【審核人員】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label`}>審核人員</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_GET_ASSET_PERSONAL2}
                      disabled
                    />
                  </div>
                </>
              )}
            />

            <Controller
              control={masterHookForm.control}
              name="editRow.LCM_BDATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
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
              name="editRow.LCM_BNO"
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
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQM_FFIRM ?? []}
                      disabled
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div>
            <div className="gridDetailToolbar mt-5 mb-0 flex items-center">
              <div className="btn-group btn-group-sm ">
                <button
                  type="button"
                  id="btnDel_D1"
                  className="btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2 !mr-0.5"
                  onClick={() => {
                    _doDelMutiDetailRow(
                      0,
                      status,
                      events.multiDetailDeletingEvent,
                      events.multiDetailDeletedEvent,
                      detailSelections,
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
        {/* 查詢的Search Panel panelSearch */}
        <MDLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.LCM_CMP"
              rules={{
                required: { value: false, message: "【單位別】不可空白!" },
              }}
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label required-label">
                      單位別
                    </label>
                  </div>
                  <div className="col-span-6">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData?.QL_LAST_CMP ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <div className="grid grid-cols-12 mb-1">
              <div className="col-span-4 control-title">
                <label className="control-label required-label">單據日期</label>
              </div>
              <div className="col-span-6 grid grid-cols-12">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.LCM_DATE_S"
                  rules={{
                    required: {
                      value: false,
                      message: "【單據日期】不可空白!",
                    },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LCM_DATE_E") &&
                          value >
                            searchHookForm.getValues("searchData.LCM_DATE_E")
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
                  name="searchData.LCM_DATE_E"
                  rules={{
                    required: {
                      value: false,
                      message: "【單據日期】不可空白!",
                    },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LCM_DATE_S") &&
                          value <
                            searchHookForm.getValues("searchData.LCM_DATE_S")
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
              name="searchData.LCM_BILLTYPE"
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
