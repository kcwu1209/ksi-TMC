/**
 * 程式名稱：9.1.12 經費項目維護
 * 系統代號：IFAA120F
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
import { PartialLayout } from "../../Layout/layout_component";

//「種類」下拉內容

const items1 = [
  { DESC: "D.借", KEY: "D", icon: null },
  { DESC: "C.貸", KEY: "C", icon: null },
];

const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAA120F";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "AOUTM_DEPT_NA",
      width: "200px",
      header: "部門",
    },
    {
      field: "AOUTM_NO",
      width: "100px",
      header: "項目編號",
    },
    {
      field: "AOUTM_NA",
      width: "300px",
      header: "項目名稱",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11];
  // (選) 目前opData 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status  set方法必須傳入MDLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (必) 目前選中的RowData  set方法必須傳入MDLayout setSelection props
  const [selection, setSelection] = useState({});
  const [YEAR, setYEAR] = useState("");
  const [FUND, setFUND] = useState("");
  const [FUND_NM, setFUND_NM] = useState("");
  //(必要) hookform
  const masterHookForm = useForm();
  //(必要) hookform
  const searchHookForm = useForm();
  const editRow = masterHookForm.getValues("editRow");
  const searchData = searchHookForm.getValues("searchData");
  const displayRow = useForm();
  const [isShow, setIsShow] = useState(false);
  const [details, setDetails] = useState([]);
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
  //開啟自定義視窗
  const openModal = () => {
    setIsShow(true); //開啟 modal
  };

  //按下自定義視窗的確定按鈕
  const Submit = () => {
    // MON_POST();
  };

  //按下自定義視窗的取消、X按鈕
  const Cancel = () => {
    setIsShow(false); //關閉 modal
  };
  //拷貝條件查詢Modal
  const ModalProps = {
    title: "請輸入過帳條件",
    show: isShow,
    className: "mt-[8%]",
    setShow: setIsShow,
    submit: Submit,
    cancel: Cancel,
    onClose: Cancel,
  };
  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //查詢條件顯示
      setYEAR(a_arg.searchData.AOUTM_YEAR);
      //更新顯示年度單位
      setFUND_NM(
        a_arg.opData.QL_AOUTM_CMP.filter(
          (item) => item.KEY === a_arg.searchData.AOUTM_CMP
        )[0].DESC
      );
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
      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
      //查詢條件顯示
      setYEAR(searchData.AOUTM_YEAR);
      //更新顯示年度單位
      setFUND_NM(
        opData.QL_AOUTM_CMP.filter(
          (item) => item.KEY === searchData.AOUTM_CMP
        )[0].DESC
      );
    },
    searched_error: (a_arg) => {},
    inserted: () => {
      masterHookForm.setValue("editRow.AOUTM_YEAR", searchData.AOUTM_YEAR);
      masterHookForm.setValue("editRow.AOUTM_CMP", searchData.AOUTM_CMP);
      masterHookForm.setValue("editRow.AOUTM_DEPT", searchData.AOUTM_DEPT);
      masterHookForm.setValue("editRow.AOUTM_NO", "");
      masterHookForm.setValue("editRow.AOUTM_NA", "");
      masterHookForm.setValue("editRow.AOUTM_SNA", "");
      masterHookForm.setValue("editRow.AOUTM_FLAG", "");
      masterHookForm.setValue("editRow.AOUTM_FLAG1", "");
    },
    //有問題
    posting: (a_arg) => {
      console.log(detailsData0);
      console.log(masterHookForm.getValues());
      let I_detail = details0DataHook;
      if (I_detail.length == 0) {
        a_arg.cancel = true;
        swal("明細資料尚未建立!");
      }
    },
    posted: () => {},
    posted_error: () => {},
    deleting: () => {},
    deleted: () => {},
    copying: () => {},
    copyed: () => {},
    printing: () => {},
    expXLSing: () => {},
    expXLSing_error: () => {},
    detailInsertedEvent: (a_arg) => {
      const detailsData = masterHookForm.getValues("detailsData0");
      const lastIndex = masterHookForm.getValues("detailsData0").length - 1; //取得明細length-1
      let num = "";

      //自動產生編號
      let cnt = parseInt(masterHookForm.getValues("detailsData0").length - 1);
      if (cnt == 0) {
        details0DataHook.update(lastIndex, {
          AOUTD_SEQ: "001",
          AOUTD_YEAR: masterHookForm.getValues("editRow.AOUTM_YEAR"),
          AOUTD_CMP: masterHookForm.getValues("editRow.AOUTM_CMP"),
          AOUTD_DEPT: masterHookForm.getValues("editRow.AOUTM_DEPT"),
          AOUTD_NO: masterHookForm.getValues("editRow.AOUTM_NO"),
          AOUTD_DC: "D",
          AOUTD_ACCOUNT: "",
          AOUTD_USE: "",
          UPD_NO: "",
          UPD_DATE: "",
          UPD_IP: "",
          CRT_NO: "",
          CRT_DATE: "",
          CRT_IP: "",
        });
      } else {
        num = (parseInt(detailsData[cnt - 1].AOUTD_SEQ) + 1)
          .toString()
          .padStart(3, "0");
        details0DataHook.update(lastIndex, {
          AOUTD_SEQ: num,
          AOUTD_YEAR: masterHookForm.getValues("editRow.AOUTM_YEAR"),
          AOUTD_CMP: masterHookForm.getValues("editRow.AOUTM_CMP"),
          AOUTD_DEPT: masterHookForm.getValues("editRow.AOUTM_DEPT"),
          AOUTD_NO: masterHookForm.getValues("editRow.AOUTM_NO"),
          AOUTD_DC: "D",
          AOUTD_ACCOUNT: "",
          AOUTD_USE: "",
          UPD_NO: "",
          UPD_DATE: "",
          UPD_IP: "",
          CRT_NO: "",
          CRT_DATE: "",
          CRT_IP: "",
        });
      }
    },
    detailInsertingEvent: () => {},
    detailCopyedEvent: () => {},
    detailCopyingEvent: () => {},
    multiDetailDeletingEvent: () => {},
    multiDetailDeletedEvent: () => {},
    detailDeletingEvent: () => {},
    detailDeletedEvent: () => {},
  };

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
  useEffect(() => {
    if (detailsData0) {
      console.log("data0", detailsData0);
    }
  }, [detailsData0]);
  //設定gridDetails中第一個gridDetail的欄位與是否要有特定的功能按鈕，目前有"選取"、"複製"、"刪除""
  addDetails(
    gridDetails,
    true,
    true,
    true,
    [
      {
        field: "AOUTD_SEQ",
        width: "100px",
        header: "序號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AOUTD_SEQ}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].AOUTD_SEQ`}
              rules={{
                required: { value: false, message: "【序號】不可空白!" },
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
        field: "AOUTD_DC",
        width: "100px",
        header: "借貸別",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AOUTD_DC}
              control={masterHookForm.control}
              name={`detailsData0[${rowIdx}].AOUTD_DC`}
              rules={{
                required: { value: false, message: "【借貸別】不可空白!" },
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
                    <DropDown value={value} setValue={onChange} data={items1} />
                  </div>
                </div>
              )}
            />
          );
        },
      },
      {
        field: "AOUTD_ACCOUNT",
        width: "200px",
        header: "會計科目",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AOUTD_ACCOUNT}
              name={`detailsData0[${rowIdx}].AOUTD_ACCOUNT`}
              rules={{
                required: {
                  value: false,
                  message: "【會計科目】不可空白!",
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
                        value={value ?? ""}
                        setValue={onChange}
                        data={opData.DL_D_CODE}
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
        field: "AOUTD_USE",
        width: "200px",
        header: "用途別",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AOUTD_USE}
              name={`detailsData0[${rowIdx}].AOUTD_USE`}
              rules={{
                required: { value: false, message: "【金額性質】不可空白!" },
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
                        data={opData.DL_D_USE}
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
        title={`9.1.12 經費項目維護(IFAA120F)`}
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
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MDLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">年度</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={YEAR}
                setValue={setYEAR}
                type="text"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={FUND_NM}
                setValue={setFUND_NM}
                type="text"
                disabled={true}
              />
            </div>
          </div>
        </MDLayout.panelGridMaster>
        <MDLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.AOUTM_YEAR"
              rules={{
                required: { value: false, message: "【年度】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      年度
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_AOUTM_YEAR}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.AOUTM_CMP"
              rules={{
                required: { value: false, message: "【單位】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-2 sm:col-span-2 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      單位
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_AOUTM_CMP}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.AOUTM_DEPT"
              rules={{
                required: { value: false, message: "【部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      部門
                    </label>
                  </div>
                  <div className=" col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_AOUTM_DEPT}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.AOUTM_NO"
              rules={{
                required: { value: false, message: "【項目編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      項目編號
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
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
              name="editRow.AOUTM_NA"
              rules={{
                required: { value: false, message: "【項目名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label`}>項目名稱</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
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
              name="editRow.AOUTM_SNA"
              rules={{
                required: { value: false, message: "【項目簡稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className={`control-label `}>項目簡稱</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3">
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
              name="editRow.AOUTM_FLAG"
              rules={{
                required: { value: false, message: "【狀態】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label`}>狀態</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-2">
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
          <div>
            <div className="gridDetailToolbar mt-5 mb-0 flex items-center">
              <div className="btn-group btn-group-sm ">
                <button
                  type="button"
                  id="btnIns_D1"
                  className=" btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2 !mr-1"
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
              name="searchData.AOUTM_YEAR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">年度</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_AOUTM_YEAR}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AOUTM_CMP"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">單位</label>
                  </div>
                  <div className="  sm:col-span-6 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_AOUTM_CMP}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AOUTM_DEPT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">部門</label>
                  </div>
                  <div className="  sm:col-span-6 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_AOUTM_DEPT}
                    />
                  </div>
                </div>
              )}
            />
          </div>
        </MDLayout.panelSearch>
        <PartialLayout.partialPanelPrint>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AOUTM_YEAR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">年度</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AOUTM_CMP"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">單位</label>
                  </div>
                  <div className="sm:col-span-6 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AOUTM_DEPT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">部門</label>
                  </div>
                  <div className="sm:col-span-6 md:col-span-7 lg:col-span-7 xl:col-span-7">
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
        </PartialLayout.partialPanelPrint>
      </MDLayout>
    </>
  );
};

export default Index;
