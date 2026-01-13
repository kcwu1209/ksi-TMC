/**
 * 程式名稱：90-1-04-系統選單維護
 * 系統代號：SYSMNUMI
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
import { Checkbox } from "../../Component/Checkbox";


const Index = () => {
  //(必要)程式代碼
  const progNo = "SYSMNUMI";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "PARENTID",
      width: "100px",
      header: "目錄代碼",
    },
    {
      field: "UP_DPSNA",
      width: "250px",
      header: "中文",
    },
    {
      field: "SORTNO",
      width: "50px",
      header: "項次",
    },
    {
      field: "PROG_NO",
      width: "150px",
      header: "程式代碼",
    },
    {
      field: "PROG_ID",
      width: "50px",
      header: "使用區分",
    },
    {
      field: "PROG_NA",
      width: "250px",
      header: "程式中文",
    },
    {
      field: "SYS_ID",
      width: "100px",
      header: "系統別",
    },
    {
      field: "MNU_TYPE",
      width: "50px",
      header: "目錄或程式",
    },
    {
      field: "CLT_OK",
      width: "50px",
      header: "狀態OK",
    },
    {
      field: "URL_PATH",
      width: "100px",
      header: "程式路徑",
    },
  ];


  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11, 12];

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
    },
    searched_error: () => {
      swal.fire({
        title: "searched_error",
        text: "輸入範圍內查不到相符合資料，請查明後繼續",
        icon: "warning",
      });
    },
    inserted: (a_arg) => {
      //設定欄位預設值
      a_arg.newRow["MNU_TYPE"] = "P";
      a_arg.newRow["PROG_ID"] = 0;
      a_arg.newRow["CLT_OK"] = "N";
      a_arg.newRow["SORTNO"] = 0;
    },
    posting: (a_arg) => {
      console.log(1);
      if (editRow.SYS_ID != editRow.URL_PATH){
        swal.fire({
        title:
          "程式路徑與系統代碼不同！確定嗎?",
        text: "",
        icon: "info",
        showCancelButton: true,
        confirmButtonText: "確定",
        cancelButtonText: "取消",
      })
      .then((result) => {
        if (result.isConfirmed) {
          console.log(1);

          //a_arg.defer.resolve();
        }
      });
      }
      else{
        console.log(3);

        //a_arg.defer.resolve();
      }
    },
    detailInsertedEvent: () => {},
  };

  addDetails(
    gridDetails,
    true, //明細選取(控制按鈕顯示或隱藏)
    false, //明細複製(控制按鈕顯示或隱藏)
    true, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "ID",
        width: "300px",
        header: "語系編碼",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.ID}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].ID`}
              rules={{
                required: { value: true, message: "【語系編碼】不可空白!" },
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
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.Culture}
                      filterable={true}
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
        field: "NAME",
        width: "350px",
        header: "名稱",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.NAME}
              name={`detailsData0.[${rowIdx}].NAME`}
              rules={{
                required: {
                  value: true,
                  message: "【名稱】不可空白!",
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
        title={`90-1-04-系統選單維護(SYSMNUMI)`}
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
              name="editRow.PARENTID"
              rules={{
                required: { value: false, message: "【目錄代碼】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label ">目錄代碼</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.PARENTID}
                      filterable={true}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.SORTNO"
              rules={{
                required: { value: false, message: "【排序編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-6 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label ">排序編號</label>
                  </div>
                  <div className="col-span-6 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      isNumberText
                      maxLength={3}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.MNU_TYPE"
              rules={{
                required: { value: false, message: "【目錄或程式】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">目錄或程式</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                  <RadioGroup
                    items={[
                      { KEY: "P", DESC: "程式" },
                      { KEY: "M", DESC: "目錄" },
                    ]}
                    selectedValue={value}
                    onSelectedValue={onChange}
                    className="radio-inline"
                  />
                  </div>
                </>
              )}
            />
            
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.PROG_NO"
              rules={{
                required: { value: true, message: "【程式名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">程式名稱</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      maxLength={10}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.PROG_ID"
              rules={{
                required: { value: true, message: "【使用區分】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-6 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">使用區分</label>
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      maxLength={8}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.PROG_NA"
              rules={{
                required: { value: true, message: "【中文名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">中文名稱</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      maxLength={80}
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
                required: { value: false, message: "【系統代碼】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label ">系統代碼</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.COMSYS_ID}
                      filterable={true}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.MAXQUCNT"
              rules={{
                required: { value: false, message: "【最大查詢筆數】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-6 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">最大查詢筆數</label>
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      maxLength={8}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.URL_PATH"
              rules={{
                required: { value: false, message: "【程式路徑】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label ">程式路徑</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      maxLength={50}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.CLT_OK"
              rules={{
                required: { value: false, message: "【程式狀態】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-6 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label ">程式狀態</label>
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
                    <Checkbox
                      text="已完成"
                      trueValue={"Y"}
                      falseValue={"N"}
                      onChange={onChange}
                      selectedValue={value}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.RUN_DAY"
              render={({
                field: { onChange, value },
              }) => (
                <>
                  <div className="col-span-6 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title">
                    
                    <label className="control-label ">每月可執行(例：1;23;31)</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-6 lg:col-span-6 xl:col-span-6">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      maxLength={50}
                    />
                  </div>
                </>
              )}
            />
            
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.RUN_WDAY"
              render={({
                field: { onChange, value },
              }) => (
                <>
                  <div className="col-span-6 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title">
                    <label className="control-label ">每星期可執行日(例：1;5;7)</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-6 lg:col-span-6 xl:col-span-6">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      maxLength={50}
                    />
                  </div>
                </>
              )}
            />
            
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.RUN_TIME_B"
              render={({
                field: { onChange, value },
              }) => (
                <>
                  <div className="col-span-6 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title">

                    <label className="control-label ">每天可執行時間起(例：0800)</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-6 lg:col-span-6 xl:col-span-6">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      maxLength={50}
                    />
                  </div>
                </>
              )}
            />
            
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.RUN_TIME_E"
              render={({
                field: { onChange, value },
              }) => (
                <>
                  <div className="col-span-6 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title">

                    <label className="control-label ">每天可執行時間訖(例：1400)</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-6 lg:col-span-6 xl:col-span-6">
                    <Input
                      value={value}
                      setValue={onChange}
                      type="text"
                      maxLength={50}
                    />
                  </div>
                </>
              )}
            />
            
          </div>
          
          {/* 明細開始 */}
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
                    scrollHeight={"300px"}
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
              name="searchData.PROG_NO"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>
                      程式名稱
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
              name="searchData.PROG_NA"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>
                      中文名稱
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
                    <label className={`control-label `}>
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
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.CLT_OK"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title pr-4">
                    <label className={`control-label`}>
                      程式狀態
                    </label>
                  </div>
                  <div className=" col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-5">
                    <RadioGroup
                      items={[
                        { KEY: "", DESC: "全部" },
                        { KEY: "Y", DESC: "完成" },
                        { KEY: "N", DESC: "未完成" },
                      ]}
                      selectedValue={value}
                      onSelectedValue={onChange}
                      className="radio-inline"
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.MNU_TYPE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title pr-4">
                    <label className={`control-label`}>
                      程式/目錄
                    </label>
                  </div>
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-5">
                    <RadioGroup
                      items={[
                        { KEY: "", DESC: "全部" },
                        { KEY: "P", DESC: "程式" },
                        { KEY: "M", DESC: "目錄" },
                      ]}
                      selectedValue={value}
                      onSelectedValue={onChange}
                      className="radio-inline"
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
