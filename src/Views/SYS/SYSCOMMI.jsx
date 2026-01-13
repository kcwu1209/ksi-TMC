/**
 * 程式名稱：90-1-01-共通資料維護程式
 * 系統代號：SYSCOMMI
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import { useEffect } from "react";
import MDLayout from "../../Layout/MD_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import RadioGroup from "../../Component/Radio";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { addDetails } from "../../Common/Function";
import { KsiEnum } from "../../Common/Config";
import DataTable from "../../Component/Datatable";
import { faPlus, faMinus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { _doDelMutiDetailRow, _doInsDetailRow } from "../../Layout/mylib";
import DropDown from "../../Component/DropDown";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuOther } from "../../Common/Const";
import { isEmpty } from "../../Common/Function";
import { DatePicker } from "../../Component/Calendar";

const Index = () => {
  //(必要)程式代碼
  const progNo = "SYSCOMMI";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "COMM_NO",
      width: "100px",
      header: "類別代碼",
    },
    {
      field: "COMM_NA",
      width: "200px",
      header: "類別名稱",
    },
    {
      field: "SYS_ID",
      width: "100px",
      header: "系統別",
    },
    {
      field: "MEMO",
      width: "300px",
      header: "備註",
    },
    {
      field: "CODE_LEN",
      width: "130px",
      header: "Code長度",
    },
    {
      field: "TEXT_LEN",
      width: "130px",
      header: "Text長度",
    },
    {
      field: "UPD_NO",
      width: "140px",
      header: "異動者代碼",
    },
    {
      field: "UPD_DATE",
      width: "130px",
      header: "異動日期",
    },
    {
      field: "CRT_NO",
      width: "140px",
      header: "建檔者代碼",
    },
    {
      field: "CRT_DATE",
      width: "130px",
      header: "建檔日期",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8, 11, 12];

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
  const [selection, setSelection] = useState({});
  const [isFund, setIsFund] = useState(false);
  const editRow = masterHookForm.watch("editRow");
  const newRow = masterHookForm.watch("newRow");
  const searchData = searchHookForm.watch("searchData");
  const [BMWORK3_YEAR, setBMWORK3_YEAR] = useState("");
  const [BMWORK3_FUND, setBMWORK3_FUND] = useState("");
  const [BMWORK3_FUND_NM, setBMWORK3_FUND_NM] = useState("");
  const [FLAG, setFLAG] = useState("");
  const [details, setDetails] = useState([]);
  //這裡是抓搜尋值
  const [FundNo, setFundNo] = useState("000");
  const [selectedItem, setSelectedItem] = useState(FundNo);

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {},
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
      }
      //按鈕鎖定
      setFLAG(a_arg.masterData.length > 0 ? a_arg.masterData[0]["FLAG"] : "");
    },
    searched_error: () => {
      swal.fire({
        title: "searched_error",
        text: "輸入範圍內查不到相符合資料，請查明後繼續",
        icon: "warning",
      });
    },
    inserted: () => {},
    detailInsertedEvent: () => {},
  };

  addDetails(
    gridDetails,
    true, //明細選取(控制按鈕顯示或隱藏)
    true, //明細複製(控制按鈕顯示或隱藏)
    true, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "CODE_NO",
        width: "150px",
        header: "代號名稱",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.CODE_NO}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].CODE_NO`}
              rules={{
                required: { value: true, message: "【代號名稱】不可空白!" },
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
        frozenable: true,
      },
      {
        field: "CODE_TXT",
        width: "200px",
        header: "代號內容",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.CODE_TXT}
              name={`detailsData0.[${rowIdx}].CODE_TXT`}
              rules={{
                required: {
                  value: true,
                  message: "【代號內容】不可空白!",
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
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
        frozenable: true,
      },
      {
        field: "PARA_CODE",
        width: "100px",
        header: "參數屬性",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PARA_CODE}
              name={`detailsData0.[${rowIdx}].PARA_CODE`}
              rules={{
                required: { value: false, message: "【參數屬性】不可空白!" },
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.COMPARA_CODE}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
        frozenable: true,
      },
      {
        field: "PARA_CHR1",
        width: "100px",
        header: "文字參數1",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PARA_CHR1}
              name={`detailsData0.[${rowIdx}].PARA_CHR1`}
              rules={{
                required: { value: false, message: "【文字參數1】不可空白!" },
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
        field: "PARA_CHR2",
        width: "100px",
        header: "文字參數2",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PARA_CHR2}
              name={`detailsData0.[${rowIdx}].PARA_CHR2`}
              rules={{
                required: { value: false, message: "【文字參數2】不可空白!" },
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
        field: "PARA_CHR3",
        width: "100px",
        header: "文字參數3",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PARA_CHR3}
              name={`detailsData0.[${rowIdx}].PARA_CHR3`}
              rules={{
                required: { value: false, message: "【文字參數3】不可空白!" },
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
        field: "PARA_NUM1",
        width: "100px",
        header: "數字參數1",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PARA_NUM1}
              name={`detailsData0.[${rowIdx}].PARA_NUM1`}
              rules={{
                required: { value: false, message: "【數字參數1】不可空白!" },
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
        field: "PARA_NUM2",
        width: "100px",
        header: "數字參數2",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PARA_NUM2}
              name={`detailsData0.[${rowIdx}].PARA_NUM2`}
              rules={{
                required: { value: false, message: "【數字參數2】不可空白!" },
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
        field: "PARA_NUM3",
        width: "100px",
        header: "數字參數3",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PARA_NUM3}
              name={`detailsData0.[${rowIdx}].PARA_NUM3`}
              rules={{
                required: { value: false, message: "【數字參數3】不可空白!" },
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
        field: "PARA_DATE1",
        width: "100px",
        header: "日期參數1",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PARA_DATE1}
              name={`detailsData0.[${rowIdx}].PARA_DATE1`}
              rules={{
                required: { value: false, message: "【日期參數1】不可空白!" },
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
                      <DatePicker
                        value={value ?? ""}
                        setValue={onChange}
                        locale={"tw"}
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
        field: "PARA_DATE2",
        width: "100px",
        header: "日期參數2",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PARA_DATE2}
              name={`detailsData0.[${rowIdx}].PARA_DATE2`}
              rules={{
                required: { value: false, message: "【日期參數2】不可空白!" },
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
                      <DatePicker
                        value={value ?? ""}
                        setValue={onChange}
                        locale={"tw"}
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
        field: "PARA_DATE3",
        width: "100px",
        header: "日期參數3",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PARA_DATE3}
              name={`detailsData0.[${rowIdx}].PARA_DATE3`}
              rules={{
                required: { value: false, message: "【日期參數3】不可空白!" },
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
                      <DatePicker
                        value={value ?? ""}
                        setValue={onChange}
                        locale={"tw"}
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
        field: "MEMO",
        width: "200px",
        header: "備註",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.MEMO}
              name={`detailsData0.[${rowIdx}].MEMO`}
              rules={{
                required: { value: false, message: "【備註】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap">
                    <div className=" w-full md:w-1/6 control-title">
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
        field: "UPD_NO",
        width: "100px",
        header: "異動人員",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.UPD_NO}
              name={`detailsData0.[${rowIdx}].UPD_NO`}
              rules={{
                required: { value: false, message: "【異動人員】不可空白!" },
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
                        disabled={true}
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
        field: "UPD_DATE",
        width: "100px",
        header: "異動日期",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.UPD_DATE}
              name={`detailsData0.[${rowIdx}].UPD_DATE`}
              rules={{
                required: { value: false, message: "【異動日期】不可空白!" },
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
                        disabled={true}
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
        field: "CRT_NO",
        width: "100px",
        header: "建檔人員",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.CRT_NO}
              name={`detailsData0.[${rowIdx}].CRT_NO`}
              rules={{
                required: { value: false, message: "【建檔人員】不可空白!" },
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
                        disabled={true}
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
        field: "CRT_DATE",
        width: "100px",
        header: "建檔日期",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.CRT_DATE}
              name={`detailsData0.[${rowIdx}].CRT_DATE`}
              rules={{
                required: { value: false, message: "【建檔日期】不可空白!" },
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
                        disabled={true}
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

  return (
    <>
      <MDLayout
        title={`90-1-01-共通資料維護程式(SYSCOMMI)`}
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
          <></>
        </MDLayout.rightNavBtn>
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MDLayout.panelGridMaster>
          <></>
        </MDLayout.panelGridMaster>

        <MDLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.COMM_NO"
              rules={{
                required: { value: true, message: "【類別代碼】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      類別代碼
                    </label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="test"
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.COMM_NA"
              rules={{
                required: { value: true, message: "【類別名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      類別名稱
                    </label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="test"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.SYS_ID"
              rules={{
                required: { value: true, message: "【系統別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">系統別</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.COMSYS_ID}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.MEMO"
              rules={{
                required: { value: false, message: "【備註】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label">備註</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="test"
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
                  onClick={() =>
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
                    )
                  }
                >
                  <FontAwesomeIcon icon={faPlus} />
                  新增
                </button>
                <button
                  type="button"
                  id="btnDel_D1"
                  className="btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2"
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

        {/* 查詢的Search Panel panelSearch */}
        <MDLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.COMM_NO"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title pr-4">
                    <label className={`control-label required-label`}>
                      類別代碼
                    </label>
                  </div>
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <Input value={value} setValue={onChange} type="text" />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.COMM_NA"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title pr-4">
                    <label className={`control-label required-label`}>
                      類別名稱
                    </label>
                  </div>
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-7">
                    <Input value={value} setValue={onChange} type="text" />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.SYS_ID"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title pr-4">
                    <label className={`control-label required-label`}>
                      系統別
                    </label>
                  </div>
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.COMSYS_ID}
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
