/**
 * 程式名稱：7.1.9 資產盤點作業
 * 系統代號：IFAL090F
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
import { faPlus, faMinus, faSearch } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { _doDelMutiDetailRow, _doInsDetailRow } from "../../Layout/mylib";
import DropDown from "../../Component/DropDown";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuOther } from "../../Common/Const";
import { isEmpty } from "../../Common/Function";
import { QuBtn } from "../../Component/QuModal";
import { DatePicker } from "../../Component/Calendar";
import RadioGroup from "../../Component/Radio";

const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAL090F";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "FPPTYACQMI_CODE",
      width: "100px",
      header: "取得單號",
    },
    {
      field: "FPPTYACQMI_RESO_C",
      width: "100px",
      header: "取得原因",
    },
    {
      field: "FPPTYACQMI_DATE",
      width: "150px",
      header: "取得日期",
      itemTemplate: (rawData) => {
        let l_date = rawData[""];
        return (
          l_date.substring(0, 3) +
          "/" +
          l_date.substring(3, 5) +
          "/" +
          l_date.substring(5, 7)
        );
      },
    },
    {
      field: "FPPTYACQMI_KIND_C",
      width: "120px",
      header: "財產類別",
    },
    {
      field: "FPPTYACQMI_NA",
      width: "200px",
      header: "資產名稱",
    },
    {
      field: "FPPTYACQMI_SUPPLY_C",
      width: "250px",
      header: "供應廠商",
    },
    {
      field: "FPPTYACQMI_VCHRNO",
      width: "150px",
      header: "製票號碼",
    },
    {
      field: "FPPTYACQMI_PAY_NO",
      width: "150px",
      header: "傳票號碼",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11];

  // (選) 目前opData 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status  set方法必須傳入MDLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (必) 目前選中的RowData  set方法必須傳入MDLayout setSelection props

  //(必要) hookform
  const masterHookForm = useForm();
  //(必) 明細的gridDetails(對應到angular版的gridDetails，為2維陣列)
  let gridDetails = [];
  const [details, setDetails] = useState([]);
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
  //設定gridDetails中第一個gridDetail的欄位與是否要有特定的功能按鈕，目前有"選取"、"複製"、"刪除""
  //(必要) hookform
  const searchHookForm = useForm();
  const displayRow = useForm();
  const [selection, setSelection] = useState({});
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");
  const [FLAG, setFLAG] = useState("");
  const [YEAR, setYEAR] = useState("");
  const [FUND, setFUND] = useState("");
  const [FUND_NM, setFUND_NM] = useState("");

  //自訂義下拉選單
  const items1 = [{ DESC: "1.購入", KEY: "1", icon: null }];

  const items2 = [
    { DESC: "1.辦公設備", KEY: "1", icon: null },
    { DESC: "2.資訊設備", KEY: "2", icon: null },
    { DESC: "3.通訊設備", KEY: "3", icon: null },
    { DESC: "4.運輸設備", KEY: "4", icon: null },
    { DESC: "5.其他設備", KEY: "5", icon: null },
    { DESC: "6.雜項購置", KEY: "6", icon: null },
    { DESC: "7.租賃權益改良", KEY: "7", icon: null },
    { DESC: "8.無形資產", KEY: "8", icon: null },
  ];
  const items3 = [
    { DESC: "1.正常提列", KEY: "1", icon: null },
    { DESC: "2.不提折舊", KEY: "2", icon: null },
  ];
  const items4 = [
    { DESC: "F.定期盤點", KEY: "F", icon: null },
    { DESC: "N.不予盤點", KEY: "N", icon: null },
    { DESC: "R.不定期抽盤", KEY: "R", icon: null },
  ];
  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      console.log(a_arg);

      //查詢條件顯示
      setYEAR(a_arg.searchData.FPPTYACQMI_YEAR);
      setFUND(a_arg.searchData.FPPTYACQMI_FUND);
      //更新顯示年度基金別
      setFUND_NM(
        a_arg.opData.QL_FPPTYACQMI_FUND.filter(
          (item) => item.KEY === a_arg.searchData.FPPTYACQMI_FUND
        )[0].DESC
      );
      //按鈕鎖定
      setFLAG(a_arg.masterData.length > 0 ? a_arg.masterData[0]["FLAG"] : "");
    },
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {},
    searched_error: () => {},
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {},
    detailInsertedEvent: () => {},
    detailInsertingEvent: () => {},
    detailDeletedEvent: () => {},
    detailCopyedEvent: () => {},
    detailCopyingEvent: () => {},
    multiDetailDeletingEvent: () => {},
    multiDetailDeletedEvent: () => {},
    detailDeletingEvent: () => {},

    /**
     * 刪除後事件 deleted
     * @param {Array} a_arg
     */
    deleted: () => {},
    deleting: () => {},
    editing: () => {},
    /**
     * QuModal查詢子視窗顯示事件 quModaling 設定查詢子視窗屬性及預設參數
     * @param {Array} a_arg
     */
    quModaling: () => {},
    quModalCallbacked: () => {},
    posted: () => {},
    posting: () => {},
  };

  //取得成本計算
  const calculateCost = (price, num) => price * num;
  const price = masterHookForm.watch("editRow.FPPTYACQMI_PRICE");
  const num = masterHookForm.watch("editRow.FPPTYACQMI_NUM");

  // 動態計算成本
  useEffect(() => {
    if (price && num) {
      const cost = calculateCost(price, num);
      masterHookForm.setValue("editRow.FPPTYACQMI_COST", cost);
    }
  }, [price, num]); // 監聽 price 和 num 的變化

  addDetails(
    gridDetails,
    true, //明細選取(控制按鈕顯示或隱藏)
    false, //明細複製(控制按鈕顯示或隱藏)
    false, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "FPPTYACQDI_NO",
        width: "200px",
        header: "資產編號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_NO}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_NO`}
              rules={{
                required: {
                  value: true,
                  message: "【資產編號】不可空白!",
                },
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
                    <div className="w-full md:w-full">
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
        field: "FPPTYACQDI_SEQ",
        width: "70px",
        header: "序號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_SEQ}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_SEQ`}
              rules={{
                required: { value: true, message: "【序號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="flex flex-wrap">
                  <div className="w-full md:w-1/6 control-title">
                    <ErrorIcon error={error} />
                  </div>
                  <div className="w-full md:w-full">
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
          );
        },
      },
      {
        field: "FPPTYACQDI_ACDATE",
        width: "120px",
        header: "取得日期",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_ACDATE}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_ACDATE`}
              rules={{
                required: { value: true, message: "【取得日期】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="flex flex-wrap">
                  <div className="w-full md:w-1/6 control-title">
                    <ErrorIcon error={error} />
                  </div>
                  <div className="w-full md:w-full">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </div>
              )}
            />
          );
        },
      },
      {
        field: "FPPTYACQDI_COST",
        width: "150px",
        header: "取得單價",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_COST}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_COST`}
              rules={{
                required: {
                  value: false,
                  message: "【取得成本】不可空白!",
                },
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
                      <Input
                        value={value ?? 0}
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
        field: "FPPTYACQDI_PTDEPT",
        width: "130px",
        header: "保管部門",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_PTDEPT}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_PTDEPT`}
              rules={{
                required: { value: false, message: "【保管部門】不可空白!" },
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
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_FPPTYACQDI_PTDEPT ?? []}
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
        field: "FPPTYACQDI_PTNO",
        width: "150px",
        header: "保管人員",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_PTNO}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_PTNO`}
              rules={{
                required: { value: false, message: "【保管人員】不可空白!" },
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
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_FPPTYACQDI_PTNO ?? []}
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
        field: "FPPTYACQDI_UDEPT",
        width: "120px",
        header: "使用部門",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_UDEPT}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_UDEPT`}
              rules={{
                required: { value: false, message: "【使用部門】不可空白!" },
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
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_FPPTYACQDI_UDEPT ?? []}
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
        field: "FPPTYACQDI_SPLC",
        width: "180px",
        header: "存放位置",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_SPLC}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_SPLC`}
              rules={{
                required: { value: false, message: "【存放位置】不可空白!" },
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
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_FPPTYACQDI_SPLC ?? []}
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
        field: "FPPTYACQDI_TEL",
        width: "150px",
        header: "分機",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_TEL}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_TEL`}
              rules={{
                required: { value: false, message: "【分機】不可空白!" },
                maxLength: { value: 30, message: "【分機】長度不可超過30!" },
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
        field: "FPPTYACQDI_BCODE",
        width: "100px",
        header: "資產條碼",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_BCODE}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_BCODE`}
              rules={{
                required: { value: false, message: "【資產條碼】不可空白!" },
                maxLength: {
                  value: 20,
                  message: "【資產條碼】長度不可超過20!",
                },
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
        field: "FPPTYACQDI_STATE",
        width: "90px",
        header: "狀態",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_STATE}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_STATE`}
              rules={{
                required: { value: false, message: "【狀態】不可空白!" },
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
                        value={value ?? []}
                        setValue={onChange}
                        data={opData.DL_FPPTYACQDI_STATE ?? []}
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
        field: "FPPTYACQDI_ACCEP",
        width: "50px",
        header: "驗收",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_ACCEP}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_ACCEP`}
              rules={{
                required: { value: false, message: "【驗收】不可空白!" },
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
        field: "FPPTYACQDI_FINVE",
        width: "90px",
        header: "初盤-狀態",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_FINVE}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_FINVE`}
              rules={{
                required: { value: false, message: "【初盤-狀態】不可空白!" },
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
        field: "FPPTYACQDI_FUSER",
        width: "90px",
        header: "初盤-人員",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_FUSER}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_FUSER`}
              rules={{
                required: { value: false, message: "【初盤-人員】不可空白!" },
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
        field: "FPPTYACQDI_FTIME",
        width: "200px",
        header: "初盤-時間",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_FTIME}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_FTIME`}
              rules={{
                required: { value: false, message: "【初盤-時間】不可空白!" },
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
        field: "FPPTYACQDI_SINVE",
        width: "90px",
        header: "複盤-盤點狀態",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_SINVE}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_SINVE`}
              rules={{
                required: {
                  value: false,
                  message: "【複盤-盤點狀態】不可空白!",
                },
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
        field: "FPPTYACQDI_SUSER",
        width: "90px",
        header: "複盤-人員",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_SUSER}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_SUSER`}
              rules={{
                required: { value: false, message: "【複盤-人員】不可空白!" },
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
        field: "FPPTYACQDI_STIME",
        width: "200px",
        header: "複盤-時間",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_STIME}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_STIME`}
              rules={{
                required: { value: false, message: "【複盤-時間】不可空白!" },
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
        field: "FPPTYACQDI_TINVE",
        width: "90px",
        header: "抽盤-盤點狀態",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_TINVE}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_TINVE`}
              rules={{
                required: {
                  value: false,
                  message: "【抽盤-盤點狀態】不可空白!",
                },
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
        field: "FPPTYACQDI_TUSER",
        width: "90px",
        header: "抽盤-人員",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.FPPTYACQDI_TUSER}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_TUSER`}
              rules={{
                required: { value: false, message: "【抽盤-人員】不可空白!" },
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
        field: "FPPTYACQDI_TTIME",
        width: "200px",
        header: "抽盤-時間",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={rawData.ROWSEQ}
              name={`detailsData0.[${rowIdx}].FPPTYACQDI_TTIME`}
              rules={{
                required: { value: false, message: "【抽盤-時間】不可空白!" },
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

  //console.log(editRow);
  //(選)如果有選擇資料的功能，必須要宣告下面2行
  const [detailSelections, setDetailSelections] = useState([]);
  const onDetailsSelectionChange = (selections) => {
    setDetailSelections([...selections]);
  };

  return (
    <>
      <MDLayout
        title={`7.1.9 資產盤點作業(IFAL090F)`}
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
        flag={FLAG}
      >
        {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
        <MDLayout.rightNavBtn>{<></>}</MDLayout.rightNavBtn>

        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MDLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">盤點年度</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={YEAR ?? ""}
                setValue={setYEAR}
                type="text"
                placeholder="盤點年度"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">財產類別</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-2">
              <DropDown
                value={FUND_NM}
                setValue={setFUND_NM}
                data={[]}
                placeholder="--全部--"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">資產名稱</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={FUND_NM ?? ""}
                setValue={setFUND_NM}
                type="text"
                placeholder="資產名稱"
                disabled={true}
              />
            </div>
          </div>
        </MDLayout.panelGridMaster>

        <MDLayout.panelMaster>
          {/*取得單號 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_CODE"
              rules={{
                required: { value: true, message: "【取得單號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      取得單號
                    </label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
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
              name="editRow.FPPTYACQMI_DATE"
              rules={{
                required: { value: true, message: "【取得日期】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      取得日期
                    </label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/*取得原因 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_RESO"
              rules={{
                required: { value: false, message: "【取得原因】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得原因</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={items1}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_SDATE"
              rules={{
                required: { value: false, message: "【開始使用日】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">開始使用日</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/*憑證日期 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_PASSDATE"
              rules={{
                required: { value: false, message: "【憑證日期】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">憑證日期</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DatePicker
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
              name="editRow.FPPTYACQMI_PASSNO"
              rules={{
                required: { value: false, message: "【憑證號碼】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">憑證號碼</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-3">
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
          {/*使用部門 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_UDEPT"
              rules={{
                required: { value: false, message: "【使用部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">使用部門</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQMI_UDEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_SUPPLY"
              rules={{
                required: { value: false, message: "【供應廠商】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">供應廠商</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQMI_SUPPLY ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/*取得部門 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_DEPT"
              rules={{
                required: { value: false, message: "【取得部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得部門</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQMI_DEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_PNO"
              rules={{
                required: { value: false, message: "【取得人員】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得人員</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQMI_PNO ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/*保管部門 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_PTDEPT"
              rules={{
                required: { value: false, message: "【保管部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保管部門</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQMI_PTDEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_PTNO"
              rules={{
                required: { value: false, message: "【保管人員】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保管人員</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQMI_PTNO ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/* 存放位置/傳票號碼 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_SPLC"
              rules={{
                required: { value: false, message: "【存放位置】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">存放位置</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-3">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQMI_SPLC ?? []}
                    />
                  </div>
                </>
              )}
            />

            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_PAY_NO"
              rules={{
                required: { value: false, message: "【傳票號碼】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">傳票號碼</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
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
          {/* 分機/財產類別 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_TEL"
              rules={{
                required: { value: false, message: "【分機】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">分機</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </>
              )}
            />
            {/* 財產類別 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_KIND"
              rules={{
                required: { value: false, message: "【財產類別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">財產類別</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-3">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={items2}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/* 資產編號(沿用)/單位 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_GROUP"
              rules={{
                required: {
                  value: false,
                  message: "【資產編號(沿用)】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">資產編號(沿用)</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQMI_GROUP ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_UNIT"
              rules={{
                required: { value: false, message: "【單位】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">單位</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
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
          {/* 資產名稱 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_NA"
              rules={{
                required: { value: false, message: "【資產名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">資產名稱</label>
                  </div>
                  <div className="col-span-5 sm:col-span-5 md:col-span-7 lg:col-span-7 xl:col-span-9">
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
          {/* 型號規格 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_SPECS"
              rules={{
                required: { value: false, message: "【型號規格】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">型號規格</label>
                  </div>
                  <div className="col-span-5 sm:col-span-5 md:col-span-7 lg:col-span-7 xl:col-span-9">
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
          {/* 資產描述 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_MEMO"
              rules={{
                required: { value: false, message: "【資產描述】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">資產描述</label>
                  </div>
                  <div className="col-span-5 sm:col-span-5 md:col-span-7 lg:col-span-7 xl:col-span-9">
                    <textarea
                      value={!value ? "" : value}
                      onChange={onChange}
                      rows={3}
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
          {/* 廠牌/維修廠商 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_BRAND"
              rules={{
                required: { value: false, message: "【廠牌】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">廠牌</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-3">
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
              name="editRow.FPPTYACQMI_FFIRM"
              rules={{
                required: { value: false, message: "【維修廠商】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">維修廠商</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQMI_FFIRM ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/* 取得單價/取得成本/取得數量 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_PRICE"
              rules={{
                required: { value: false, message: "【取得單價】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得單價</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <Input
                      value={value ?? 0}
                      setValue={onChange}
                      type="number"
                      isThousandedNumber
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_NUM"
              rules={{
                required: { value: false, message: "【取得數量】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得數量</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
                    <Input
                      value={value ?? 0}
                      setValue={onChange}
                      type="number"
                      isThousandedNumber
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_COST"
              rules={{
                required: { value: false, message: "【取得成本】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得成本</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <Input
                      value={value ?? 0}
                      setValue={onChange}
                      type="number"
                      isThousandedNumber
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/* 保證書編號/耐用單位/預留殘值 */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_GUNO"
              rules={{
                required: { value: false, message: "【保證書編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保證書編號</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-3">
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
              name="editRow.FPPTYACQMI_DURUNT"
              rules={{
                required: { value: false, message: "【耐用單位】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">耐用單位</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2 content-center">
                    <RadioGroup
                      items={[
                        { KEY: "1", DESC: "年度" },
                        { KEY: "2", DESC: "月份" },
                      ]}
                      selectedValue={value ?? ""}
                      onSelectedValue={onChange}
                      // onChange={()=>GET_DUR_YM()}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_DURABLE"
              rules={{
                required: { value: false, message: "【預留殘值】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">預留殘值</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 content-center">
                    <RadioGroup
                      items={[
                        { KEY: "1", DESC: "是" },
                        { KEY: "0", DESC: "否" },
                      ]}
                      selectedValue={value ?? ""}
                      onSelectedValue={onChange}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/* 折舊狀況/盤點方式/耐用年數(年) */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_DEPRE"
              rules={{
                required: { value: false, message: "【折舊狀況】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">折舊狀況</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={items3}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_INVENT"
              rules={{
                required: { value: false, message: "【盤點方式】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">盤點方式</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={items4}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_DURYEAR"
              rules={{
                required: {
                  value: false,
                  message: "【耐用年數(年)】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">耐用年數(年)</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
                    <Input
                      value={value ?? 0}
                      setValue={(val) => {
                        const year = parseFloat(val);
                        if (!isNaN(year)) {
                          // 計算月份並四捨五入到小數點後一位
                          const months = Math.round(year * 12 * 10) / 10;
                          const currentMonths = masterHookForm.getValues(
                            "editRow.FPPTYACQMI_UMO"
                          );
                          // 僅在值不同時更新
                          if (currentMonths !== months.toString()) {
                            masterHookForm.setValue(
                              "editRow.FPPTYACQMI_UMO",
                              months
                            ); // 更新月份欄位
                          }
                        } else {
                          masterHookForm.setValue("editRow.FPPTYACQMI_UMO", ""); // 清空月份欄位
                        }
                        onChange(val); // 更新年數欄位
                      }}
                      type="number"
                      isFloat={1}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/* 保修截止日/保修期間(月)/耐用年數(月) */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_GUDATE"
              rules={{
                required: { value: false, message: "【保修截止日】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保修截止日</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FPPTYACQMI_GUMO"
              rules={{
                required: {
                  value: false,
                  message: "【保修期間(月)】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保修期間(月)</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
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
              name="editRow.FPPTYACQMI_UMO"
              rules={{
                required: {
                  value: false,
                  message: "【耐用年數(月)】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">耐用年數(月)</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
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
                            "editRow.FPPTYACQMI_DURYEAR"
                          );
                          // 僅在值不同時更新
                          if (currentYear !== year.toString()) {
                            masterHookForm.setValue(
                              "editRow.FPPTYACQMI_DURYEAR",
                              year
                            ); // 更新年數欄位
                          }
                        } else {
                          masterHookForm.setValue(
                            "editRow.FPPTYACQMI_DURYEAR",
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
          <div>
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
                    selectable
                    selectionMode="checkbox"
                    onSelectionChange={onDetailsSelectionChange}
                    selection={detailSelections}
                    resizableColumns
                    events={gridDetails[0].events} //新增後讓捲軸跳動
                  />
                )}
              />
            </div>
          </div>
        </MDLayout.panelMaster>

        {/* 查詢的Search Panel panelSearch */}
        <MDLayout.panelSearch>
          <div className="w-[200px] md:w-[600px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.FPPTYACQMI_YEAR"
              rules={{
                required: { value: true, message: "【盤點年度】不可空白!" },
                maxLength: { value: 3, message: "超過3字" },
              }}
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label required-label">
                      盤點年度
                    </label>
                  </div>
                  <div className="col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.QL_FPPTYACQMI_YEAR ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.FPPTYACQMI_KIND"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">財產類別</label>
                  </div>
                  <div className="col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={items1}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.FPPTYACQMI_NA"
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
