/**
 * 程式名稱：9.1.19 五年來營運項目公式設定檔
 * 系統代號：IFAA190F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useEffect, useContext } from "react";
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
import { PartialLayout } from "../../Layout/layout_component";
import { LoadingContext } from "../Shared/Layout";

const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAA190F";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "AMFORMULA1_PLANNO",
      width: "100px",
      header: "項目編號",
    },
    {
      field: "AMFORMULA1_PLAN",
      width: "300px",
      header: "項目名稱",
    },
    {
      field: "AMFORMULA1_UNIT",
      width: "100px",
      header: "單位",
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
  const newRow = masterHookForm.watch("newRow");
  const searchData = searchHookForm.watch("searchData");
  const [FLAG, setFLAG] = useState("");
  const [isFund, setIsFund] = useState(false);
  const [isNotFund, setIsNotFund] = useState(false);
  const [YEAR, setYEAR] = useState("");
  const [FUND, setFUND] = useState("");
  const [FUND_NM, setFUND_NM] = useState("");
  const { showloading, setshowloading } = useContext(LoadingContext);
  const [isShow, setIsShow] = useState(false);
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
    inited: (a_arg) => {
      //查詢條件顯示
      setYEAR(a_arg.searchData.AMFORMULA1_YEAR);
      setFUND(a_arg.searchData.AMFORMULA1_FUND);
      //更新顯示年度基金別
      setFUND_NM(
        a_arg.opData.QL_AMFORMULA1_FUND.filter(
          (item) => item.KEY === a_arg.searchData.AMFORMULA1_FUND
        )[0].DESC
      );
      //按鈕鎖定
      setFLAG(a_arg.masterData.length > 0 ? a_arg.masterData[0]["FLAG"] : "");
    },
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      //查詢條件顯示
      setYEAR(searchData.AMFORMULA1_YEAR);
      setFUND(searchData.AMFORMULA1_FUND);
      //更新顯示年度基金別
      setFUND_NM(
        opData.QL_AMFORMULA1_FUND.filter(
          (item) => item.KEY === searchData.AMFORMULA1_FUND
        )[0].DESC
      );
      //按鈕鎖定
      setFLAG(a_arg.masterData.length > 0 ? a_arg.masterData[0]["FLAG"] : "");

      if (a_arg.masterData.length === 0) {
        swal.fire({
          title: "輸入範圍內查不到相符合資料，請查明後繼續",
          text: "",
          icon: "",
        });
      }
    },
    searching: () => {},
    searched_error: () => {},
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {
      //新增預設值
      masterHookForm.setValue(
        "editRow.AMFORMULA1_YEAR",
        searchData.AMFORMULA1_YEAR
      );
      masterHookForm.setValue(
        "editRow.AMFORMULA1_FUND",
        searchData.AMFORMULA1_FUND
      );
      masterHookForm.setValue("editRow.AMSOURCE_ID", "3");
      masterHookForm.setValue("editRow.AMSOURCE_KIND", "1");
      masterHookForm.setValue("editRow.AMSOURCE_TYPE3", "0");
    },
    detailInsertedEvent: (a_arg) => {
      const lastIndex = masterHookForm.getValues("detailsData0");

      if (a_arg.index == 0) {
        details0DataHook.update(lastIndex, {
          // FMNGCUN_BUDG: 0,
          // FMNGCUN_AMT: 0,
          // FMNGCUN_SAMT: 0,
          // FMNGCUN_VCH_NO: "",
          // FMNGCUN_LOCK: "0",
        });
      }
      GET_DL_FUND();
    },
    detailInsertingEvent: () => {},
    deleted: () => {},
    deleting: () => {},
  };

  //年度→基金別下拉(查詢)
  const GET_QL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["AMFORMULA1_YEAR"] = searchData.AMFORMULA1_YEAR;
    doQuOther(progNo, l_delta)
      .then((result) => {
        const updatedOpData = {
          ...opData,
          QL_AMFORMULA1_FUND: result.GET_FUND,
        };
        setOpData(updatedOpData);
        // opData.QL_AMFORMULA1_FUND = result.GET_FUND;
        //判斷下拉是否有資料、原選取值是否還可選
        if (
          updatedOpData.QL_AMFORMULA1_FUND != "" &&
          updatedOpData.QL_AMFORMULA1_FUND.filter(
            (item) => item.KEY === searchData.AMFORMULA1_FUND
          ) == null
        ) {
          //預設帶入第一筆
          searchHookForm.setValue(
            "searchData.AMFORMULA1_FUND",
            updatedOpData.QL_AMFORMULA1_FUND[0].KEY
          );
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //年度→基金別下拉(編輯)
  const GET_DL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND"; //指定查詢
    l_delta.oldRow["AMFORMULA1_YEAR"] = editRow.AMFORMULA1_YEAR;
    doQuOther(progNo, l_delta)
      .then((result) => {
        const updatedOpData = {
          ...opData,
          DL_AMFORMULA1_FUND: result.GET_FUND,
        };
        //setOpData(updatedOpData);
        //opData.DL_AMFORMULA1_FUND = result.GET_FUND;
        //判斷下拉是否有資料
        if (
          updatedOpData.DL_AMFORMULA1_FUND != null &&
          updatedOpData.DL_AMFORMULA1_FUND.length > 0
        ) {
          //假設原本有資料但在下拉找不到符合的就預設帶入第一筆
          if (
            updatedOpData.DL_AMFORMULA1_FUND.filter(
              (item) =>
                item.KEY === masterHookForm.getValues("editRow.AMFORMULA1_FUND")
            ).length == 0
          )
            masterHookForm.setValue(
              "editRow.AMFORMULA1_FUND",
              updatedOpData.DL_AMFORMULA1_FUND[0]["KEY"]
            );
        } else {
          masterHookForm.setValue("editRow.AMFORMULA1_FUND", "");
        }
        GET_DL_ACC(updatedOpData);
        // GET_DL_USE(opData);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //會計科目、用途別連動
  const GET_DL_ACC = (opData) => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_ACC"; //指定查詢
    l_delta.oldRow["AMFORMULA1_YEAR"] = editRow.AMFORMULA1_YEAR;
    l_delta.oldRow["AMFORMULA1_FUND"] = editRow.AMFORMULA1_FUND;
    doQuOther(progNo, l_delta)
      .then((result) => {
        const updatedOpData = {
          ...opData,
          DL_FMNGCUN_CODE: result.DL_FMNGCUN_CODE,
        };
        updatedOpData.DL_AMFORMULA1_CODE = result.QL_AMFORMULA1_CODE;
        updatedOpData.DL_AMFORMULA1_USE = result.QL_AMFORMULA1_USE;
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //上年度設定資料拷貝click
  const doCopyLastYear = () => {
    var MSG = "";
    if (isEmpty(searchData.AMFORMULA1_YEAR)) {
      MSG += "[年度]不可空白!<br/>";
    }
    if (isEmpty(searchData.AMFORMULA1_FUND)) {
      MSG += "[基金別]不可空白!<br/>";
    }
    if (MSG != "") {
      swal.fire(MSG, "", "warning");
      return;
    }
    //先檢查年度,基金別,畫面類別是否已有資料
    let l_delta = newDeltaQuOther();
    l_delta.name = "CHK_DATA_EXIST"; //指定那一個查詢
    l_delta.oldRow["AMFORMULA1_YEAR"] = searchData.AMFORMULA1_YEAR;
    l_delta.oldRow["AMFORMULA1_FUND"] = searchData.AMFORMULA1_FUND;
    doQuOther(progNo, l_delta).then((result) => {
      if (result.cnt != "0") {
        swal
          .fire({
            title: "本年度資料已存在，繼續執行資料將先移除後重新生成！",
            text: "",
            icon: "info",
            showCancelButton: true,
            confirmButtonText: "確定",
            cancelButtonText: "取消",
          })
          .then((result) => {
            if (result.isConfirmed) {
              doCopyData(); //執行複製
            }
          });
      } else {
        doCopyData(); //執行複製
      }
    });
  };

  //複製資料
  const doCopyData = () => {
    setshowloading(true);
    let l_delta = newDeltaQuOther();
    l_delta.name = "COPY_DATA"; //指定那一個查詢
    l_delta.oldRow["AMFORMULA1_YEAR"] = searchData.AMFORMULA1_YEAR;
    l_delta.oldRow["AMFORMULA1_FUND"] = searchData.AMFORMULA1_FUND;
    doQuOther(progNo, l_delta).then((result) => {
      if (result.msg == "") {
        swal.fire("資料拷貝完成!", "", "success").then(() => events.doSearch());
      } else {
        swal.fire(result.msg, "", "error");
      }
      setshowloading(false);
    });
  };

  addDetails(
    gridDetails,
    true, //明細選取(控制按鈕顯示或隱藏)
    true, //明細複製(控制按鈕顯示或隱藏)
    true, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "AMFORMULA1_CODE",
        width: "400px",
        header: "科目代號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AMFORMULA1_CODE}
              name={`detailsData0.[${rowIdx}].AMFORMULA1_CODE`}
              rules={{
                required: { value: true, message: "【科目代號】不可空白!" },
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
                      value={value}
                      setValue={onChange}
                      data={opData.DL_AMFORMULA1_CODE}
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
        field: "AMFORMULA1_USE",
        width: "250px",
        header: "用途別或收入別代號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AMFORMULA1_USE}
              name={`detailsData0.[${rowIdx}].AMFORMULA1_USE`}
              rules={{
                required: {
                  value: true,
                  message: "【用途別或收入別代號】不可空白!",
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_AMFORMULA1_USE}
                        disabled={status == KsiEnum.status.edit}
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
        field: "AMFORMULA1_TYPE",
        width: "100px",
        header: "加減項",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AMFORMULA1_TYPE}
              name={`detailsData0.[${rowIdx}].AMFORMULA1_TYPE`}
              rules={{
                required: {
                  value: true,
                  message: "【加減項】不可空白!",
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_AMFORMULA1_TYPE}
                        disabled={status == KsiEnum.status.edit}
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
        field: "AMFORMULA1_TYPE1",
        width: "100px",
        header: "量值選擇",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AMFORMULA1_TYPE1}
              name={`detailsData0.[${rowIdx}].AMFORMULA1_TYPE1`}
              rules={{
                required: {
                  value: false,
                  message: "【量值選擇】不可空白!",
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
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_AMFORMULA1_TYPE1}
                        disabled={status == KsiEnum.status.edit}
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
        title={`9.1.19 五年來主要營運項目分析表公式設定(IFAA190F)`}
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
          {
            <>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => doCopyLastYear()}
                >
                  <span>拷貝上年度設定資料</span>
                </button>
              </div>
            </>
          }
        </MDLayout.rightNavBtn>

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
                placeholder="年度"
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
                placeholder="單位"
                disabled={true}
              />
            </div>
          </div>
        </MDLayout.panelGridMaster>

        <MDLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.AMFORMULA1_YEAR"
              rules={{
                required: { value: true, message: "【年度】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">年度</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.DL_AMFORMULA1_YEAR}
                      disabled={status == KsiEnum.status.edit}
                      onChange={() => GET_DL_FUND()}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.AMFORMULA1_FUND"
              rules={{
                required: { value: true, message: "【單位】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      單位
                    </label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.DL_AMFORMULA1_FUND}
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
              name="editRow.AMFORMULA1_PLANNO"
              rules={{
                required: { value: true, message: "【項目編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      項目編號
                    </label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.AMFORMULA1_PLAN"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label">項目名稱</label>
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
              name="editRow.AMFORMULA1_UNIT"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label">單位</label>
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
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AMFORMULA1_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title pr-4">
                    <label className={`control-label required-label`}>年度</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.QL_AMFORMULA1_YEAR}
                      onChange={() => GET_QL_FUND()}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AMFORMULA1_FUND"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title pr-4">
                    <label className={`control-label required-label`}>單位</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-7">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.QL_AMFORMULA1_FUND}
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
              name="searchData.AMFORMULA1_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title pr-4">
                    <label className={`control-label required-label`}>年度</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.QL_AMFORMULA1_YEAR}
                      onChange={() => GET_QL_FUND()}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AMFORMULA1_FUND"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title pr-4">
                    <label className={`control-label required-label`}>單位</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-7">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.QL_AMFORMULA1_FUND}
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
