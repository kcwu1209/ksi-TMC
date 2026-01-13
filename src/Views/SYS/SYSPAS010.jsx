/**
 * 程式名稱：9.2.1.使用者帳號維護
 * 系統代號：SYSPAS010
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import MDLayout from "../../Layout/MD_Layout";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { addDetails } from "../../Common/Function";
import { KsiEnum } from "../../Common/Config";
import DataTable from "../../Component/Datatable";
import { faPlus, faMinus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileExcel, faCirclePlus } from "@fortawesome/free-solid-svg-icons";
import {
  _doDelMutiDetailRow,
  _doInsDetailRow,
  _doGetMultiRow,
} from "../../Layout/mylib";
import DropDown from "../../Component/DropDown";
import { isEmpty } from "../../Common/Function";
import { Checkbox } from "../../Component/Checkbox";
import RadioGroup from "../../Component/Radio";
import { _doExpXLS } from "../../Layout/mylib";
import { COMMONREQUEST } from "../../Common/Const";
import { QuBtn } from "../../Component/QuModal";
import IFAS090F from "../IFAS/IFAS090F";
import IFAS100F from "../IFAS/IFAS100F";
import swal from "../../Common/SweetAlert";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuOther } from "../../Common/Const";

const Index = () => {
  //(必要)程式代碼
  const progNo = "SYSPAS010";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "PASS_NO",
      width: "100px",
      header: "帳號",
    },
    {
      field: "PASS_NA",
      width: "150px",
      header: "姓名",
    },
    {
      field: "DPD_NO",
      width: "100px",
      header: "單位",
    },
    {
      field: "ROS_NO",
      width: "100px",
      header: "職稱",
    },
    {
      field: "E_MAIL",
      width: "300px",
      header: "EMAIL",
    },
    {
      field: "EMP_NO",
      width: "150px",
      header: "IP",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8, 11];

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
  const [details, setDetails] = useState([]);
  // #region 第二個明細資料設定
  //(選) 每個detailsData的fieldArray的render key，預設的欄位名稱為id，如果剛好明細資料中有id，要設定此變數
  const details1DataHookKeyName = "uid";
  //(必) 明細資料的資料建立，必須綁定masterHookForm
  const details1DataHook = useFieldArray({
    control: masterHookForm.control,
    name: "detailsData1",
    keyName: details1DataHookKeyName,
  });
  //(必) 明細資料的watch
  const detailsData1 = masterHookForm.watch("detailsData1");

  // #region 第三個明細資料設定
  //(選) 每個detailsData的fieldArray的render key，預設的欄位名稱為id，如果剛好明細資料中有id，要設定此變數
  const details2DataHookKeyName = "uid";
  //(必) 明細資料的資料建立，必須綁定masterHookForm
  const details2DataHook = useFieldArray({
    control: masterHookForm.control,
    name: "detailsData2",
    keyName: details2DataHookKeyName,
  });
  //(必) 明細資料的watch
  const detailsData2 = masterHookForm.watch("detailsData2");

  //設定gridDetails中第一個gridDetail的欄位與是否要有特定的功能按鈕，目前有"選取"、"複製"、"刪除""
  //明細Datatable Tab欄位狀態
  const [tabIndex, setTabIndex] = useState(0);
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
  const [isShow, setIsShow] = useState(false);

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
    searched: () => {},
    searched_error: () => {},
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: (a_arg) => {
      //設定欄位預設值
      a_arg.newRow["PASS_NA"] = "";
      a_arg.newRow["PASS_WD"] = "0000";
      a_arg.newRow["PASS_CODE"] = "0";
      a_arg.newRow["DEL_CD"] = "0";
      a_arg.newRow["PASS_ID"] = "";
      a_arg.newRow["CONPASS_TYPE"] = "1";
      a_arg.newRow["DPD_NO"] = "";
      a_arg.newRow["PER_SERIL_NO"] = "";
      a_arg.newRow["SPE_CODE"] = "N";
    },
    detailInsertedEvent: (a_arg) => {
      // if (a_arg.index == 0) {
      //   let lastIndex = I_detail.length - 1;
      //   details0DataHook.update(lastIndex, {
      //     FUND_FUND: "",
      //     AFUND_NAME: "",
      //   });
      //   // setDetailSelectedRowIdx(lastIndex);
      //   onDetailsSelectionChange(0)(I_detail[lastIndex], lastIndex);
      //   masterHookForm.trigger("detailsData1");
      // }
    },
    detailInsertingEvent: () => {},
    deleted: () => {},
    deleting: (a_arg) => {
      //欄位值的檢查
      if (a_arg.oldRow["COMM_NO"] == "0test") {
        a_arg.message = "此筆資料不可刪除！";
        a_arg.cancel = true;
      }
    },
    detailDeletingEvent: () => {},
    detailDeletedEvent: () => {},
    multiDetailDeletingEvent: () => {},
    multiDetailDeletedEvent: () => {},
    posting: (a_arg) => {
      //欄位值的檢查
      if (isEmpty(a_arg.newRow["PASS_NO"])) {
        a_arg.message = "使用者代碼不可空白！ ";
        a_arg.cancel = true;
      }
    },
    quModalCallbacked: (a_arg) => {
      // 如果 a_arg.dst 未定义，可以在此处根据需要生成它
      if (!a_arg.dst) {
        a_arg.dst = `QUID_${a_arg.index}`; // 假设以 index 生成 dst
      }

      // 确保 a_arg.dst 存在且为字符串
      if (
        a_arg.dst &&
        typeof a_arg.dst === "string" &&
        a_arg.dst.includes("QUID_")
      ) {
        const rowIdx = a_arg.dst.split("_")[1];
        masterHookForm.setValue(
          `detailsData0.[${rowIdx}].MNUID`,
          a_arg.oldRow.ID
        );
        masterHookForm.setValue(
          `detailsData0.[${rowIdx}].PROG_NO`,
          a_arg.oldRow.PROG_NO
        );
        masterHookForm.setValue(
          `detailsData0.[${rowIdx}].PROG_NA`,
          a_arg.oldRow.PROG_NA
        );
        masterHookForm.setValue(`detailsData0.[${rowIdx}].PASS_NO`, "A");
        masterHookForm.setValue(`detailsData0.[${rowIdx}].CAN_USE`, "Y");
        masterHookForm.setValue(`detailsData0.[${rowIdx}].UPD`, "Y");
        masterHookForm.setValue(`detailsData0.[${rowIdx}].INS`, "Y");
        masterHookForm.setValue(`detailsData0.[${rowIdx}].DEL`, "Y");
        masterHookForm.setValue(`detailsData0.[${rowIdx}].QUR`, "Y");
        masterHookForm.setValue(`detailsData0.[${rowIdx}].PRT`, "Y");
        masterHookForm.setValue(`detailsData0.[${rowIdx}].SAVEAS`, "Y");
        masterHookForm.setValue(`detailsData0.[${rowIdx}].DISPLAY`, "Y");
      } else if (
        a_arg.dst &&
        typeof a_arg.dst === "string" &&
        a_arg.dst == "btnInsMD2".toUpperCase()
      ) {
        let rowIdx = detailsData2.length;
        a_arg.rows.forEach((row) => {
          console.log(row);
          _doInsDetailRow(
            2,
            status,
            gridDetails,
            events.detailInsertingEvent,
            events.detailInsertedEvent,
            (dataIndex, l_newRow) => {
              details2DataHook.append(l_newRow);
            },
            null,
            detailsData2,
            details
          );
          masterHookForm.setValue(
            `detailsData2.[${rowIdx2}].FUND_FUND`,
            row.AFUND_FUND
          );
          masterHookForm.setValue(
            `detailsData2.[${rowIdx2}].AFUND_NAME`,
            row.AFUND_NAME
          );

          rowIdx2++;
        });
      } else if (
        a_arg.dst &&
        typeof a_arg.dst === "string" &&
        a_arg.dst == "btnInsMD1".toUpperCase()
      ) {
        let rowIdx = detailsData0.length;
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
          masterHookForm.setValue(`detailsData0.[${rowIdx}].MNUID`, row.ID);
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].PROG_NO`,
            row.PROG_NO
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].PROG_NA`,
            row.PROG_NA
          );
          masterHookForm.setValue(`detailsData0.[${rowIdx}].PASS_NO`, "A");
          masterHookForm.setValue(`detailsData0.[${rowIdx}].CAN_USE`, "Y");
          masterHookForm.setValue(`detailsData0.[${rowIdx}].UPD`, "Y");
          masterHookForm.setValue(`detailsData0.[${rowIdx}].INS`, "Y");
          masterHookForm.setValue(`detailsData0.[${rowIdx}].DEL`, "Y");
          masterHookForm.setValue(`detailsData0.[${rowIdx}].QUR`, "Y");
          masterHookForm.setValue(`detailsData0.[${rowIdx}].PRT`, "Y");
          masterHookForm.setValue(`detailsData0.[${rowIdx}].SAVEAS`, "Y");
          masterHookForm.setValue(`detailsData0.[${rowIdx}].DISPLAY`, "Y");
          rowIdx++;
        });
      }
    },
    quModalCallbacking: (a_arg) => {},
  };

  // const _doInsDetailRow = (
  //   index,
  //   status,
  //   gridDetails,
  //   detailInsertingEvent,
  //   detailInsertedEvent,
  //   appendFunc,
  //   data,
  //   detailsData
  // ) => {
  //   // 獲取當前明细筆數
  //   const newRowIdx = detailsData?.length;
  //   // 調用 detailInsertingEvent 獲取新行的 ITEMNO
  //   const newItemNo = detailInsertingEvent({ index });
  //   // 初始化新行數據
  //   const l_newRow = { ITEMNO: newItemNo }; // 添加设置 ITEMNO
  //   // 插入新行
  //   appendFunc(newRowIdx, l_newRow);

  //   // 调用 detailInsertedEvent (如果有必要)
  //   if (detailInsertedEvent) {
  //     detailInsertedEvent({ index }, newRowIdx);
  //   }
  // };

  //拷貝權限
  const COPY_VOUCH = function () {
    swal
      .fire({
        title: "",
        text: "請輸入欲拷貝者帳號",
        input: "text",
        showCancelButton: true,
        confirmButtonText: "確定",
      })
      .then(function (result1) {
        var l_delta = newDeltaQuOther();
        l_delta.name = "COPY_GROUP"; //指定那一個查詢
        l_delta.oldRow.PASS_NO = result1;
        doQuOther(progNo, l_delta).then(function (result) {
          if (result.COPY_GROUP !== undefined) {
            detailsData0[1] = []; //先將明細清空
            result.COPY_GROUP.forEach((row, i) => {
              _doInsDetailRow(1);
              detailsData0[1][i].GPASS_NO = row.GPASS_NO;
            });
          }
        });
      });
  };

  //設定gridDetails中第一個gridDetail的欄位與是否要有特定的功能按鈕，目前有"選取"、"複製"、"刪除""
  //程式(0)
  addDetails(
    gridDetails,
    true, //明細選取(控制按鈕顯示或隱藏)
    false, //明細複製(控制按鈕顯示或隱藏)
    true, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "MNUID",
        width: "150px",
        header: "ID",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.MNUID}
              name={`detailsData0.[${rowIdx}].MNUID`}
              rules={{
                required: { value: true, message: "【ID】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="flex flex-wrap">
                  <div className="w-full md:w-1/6 control-title">
                    <ErrorIcon error={error} />
                  </div>
                  <div className="w-full md:w-3/6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                  <QuBtn
                    sender={"QUID_" + rowIdx}
                    quModalCallbackedEvent={events.quModalCallbacked}
                    quModalCallbackingEvent={events.quModalCallbacking}
                    quModalingEvent={events.quModaling}
                  >
                    <IFAS090F />
                  </QuBtn>
                </div>
              )}
            />
          );
        },
      },
      {
        field: "PROG_NO",
        width: "100px",
        header: "程式代碼",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PROG_NO}
              name={`detailsData0.[${rowIdx}].PROG_NO`}
              rules={{
                required: {
                  value: true,
                  message: "【程式代碼】不可空白!",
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
        field: "PROG_NA",
        width: "380px",
        header: "程式名稱",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PROG_NA}
              name={`detailsData0.[${rowIdx}].PROG_NA`}
              rules={{
                required: { value: true, message: "【程式名稱】不可空白!" },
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
        field: "CAN_USE",
        width: "50px",
        header: "執行",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.CAN_USE}
              name={`detailsData0.[${rowIdx}].CAN_USE`}
              rules={{
                required: {
                  value: true,
                  message: "【執行】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap items-center">
                    <div className="w-full md:w-1/6 control-title flex justify-center">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-5/6 flex justify-center">
                      <Checkbox
                        text=""
                        trueValue={"Y"}
                        falseValue={"N"}
                        onChange={onChange}
                        selectedValue={value}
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
        field: "UPD",
        width: "50px",
        header: "修改",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.UPD}
              name={`detailsData0.[${rowIdx}].UPD`}
              rules={{
                required: { value: true, message: "【修改】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap items-center">
                    <div className="w-full md:w-1/6 control-title flex justify-center">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-5/6 flex justify-center">
                      <Checkbox
                        text=""
                        trueValue={"Y"}
                        falseValue={"N"}
                        onChange={onChange}
                        selectedValue={value}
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
        field: "INS",
        width: "50px",
        header: "新增",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.INS}
              name={`detailsData0.[${rowIdx}].INS`}
              rules={{
                required: { value: true, message: "【新增】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap items-center">
                    <div className="w-full md:w-1/6 control-title flex justify-center">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-5/6 flex justify-center">
                      <Checkbox
                        text=""
                        trueValue={"Y"}
                        falseValue={"N"}
                        onChange={onChange}
                        selectedValue={value}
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
        field: "DEL",
        width: "50px",
        header: "刪除",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.DEL}
              name={`detailsData0.[${rowIdx}].DEL`}
              rules={{
                required: { value: true, message: "【刪除】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap items-center">
                    <div className="w-full md:w-1/6 control-title flex justify-center">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-5/6 flex justify-center">
                      <Checkbox
                        text=""
                        trueValue={"Y"}
                        falseValue={"N"}
                        onChange={onChange}
                        selectedValue={value}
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
        field: "QUR",
        width: "50px",
        header: "查詢",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.QUR}
              name={`detailsData0.[${rowIdx}].QUR`}
              rules={{
                required: { value: true, message: "【查詢】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap items-center">
                    <div className="w-full md:w-1/6 control-title flex justify-center">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-5/6 flex justify-center">
                      <Checkbox
                        text=""
                        trueValue={"Y"}
                        falseValue={"N"}
                        onChange={onChange}
                        selectedValue={value}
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
        field: "PRT",
        width: "50px",
        header: "列印",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.PRT}
              name={`detailsData0.[${rowIdx}].PRT`}
              rules={{
                required: { value: true, message: "【列印】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap items-center">
                    <div className="w-full md:w-1/6 control-title flex justify-center">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-5/6 flex justify-center">
                      <Checkbox
                        text=""
                        trueValue={"Y"}
                        falseValue={"N"}
                        onChange={onChange}
                        selectedValue={value}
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
        field: "SAVEAS",
        width: "50px",
        header: "匯出",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.SAVEAS}
              name={`detailsData0.[${rowIdx}].SAVEAS`}
              rules={{
                required: { value: true, message: "【匯出】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap items-center">
                    <div className="w-full md:w-1/6 control-title flex justify-center">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-5/6 flex justify-center">
                      <Checkbox
                        text=""
                        trueValue={"Y"}
                        falseValue={"N"}
                        onChange={onChange}
                        selectedValue={value}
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
        field: "DISPLAY",
        width: "80px",
        header: "是否顯示",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.DISPLAY}
              name={`detailsData0.[${rowIdx}].DISPLAY`}
              rules={{
                required: { value: true, message: "【是否顯示】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="flex flex-wrap items-center">
                    <div className="w-full md:w-1/6 control-title flex justify-center">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="w-full md:w-5/6 flex justify-center">
                      <Checkbox
                        text=""
                        trueValue={"Y"}
                        falseValue={"N"}
                        onChange={onChange}
                        selectedValue={value}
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

  //設定gridDetails中第一個gridDetail的欄位與是否要有特定的功能按鈕，目前有"選取"、"複製"、"刪除""
  //群組(1)
  addDetails(
    gridDetails,
    true, //明細選取(控制按鈕顯示或隱藏)
    false, //明細複製(控制按鈕顯示或隱藏)
    true, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "GPASS_NO",
        width: "300px",
        header: "群組代碼",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details1DataHook.fields[rowIdx]?.GPASS_NO}
              control={masterHookForm.control}
              name={`detailsData1.[${rowIdx}].GPASS_NO`}
              rules={{
                required: { value: true, message: "【群組代碼】不可空白!" },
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
                      data={opData.GPASS_NO}
                      filterable={true}
                    />
                  </div>
                </div>
              )}
            />
          );
        },
      },
    ],
    events.detailDeletingEvent,
    events.detailDeletedEvent,
    events.detailCopyedEvent,
    events.detailCopyingEvent,
    details1DataHook,
    details1DataHookKeyName,
    masterHookForm,
    details
  );
  //(選)如果有選擇資料的功能，必須要宣告下面2行
  const [detailSelections1, setDetailSelections1] = useState([]);
  const onDetailsSelectionChange1 = (selections) => {
    setDetailSelections1([...selections]);
  };

  //設定gridDetails中第一個gridDetail的欄位與是否要有特定的功能按鈕，目前有"選取"、"複製"、"刪除""
  //基金別(2)
  addDetails(
    gridDetails,
    true, //明細選取(控制按鈕顯示或隱藏)
    false, //明細複製(控制按鈕顯示或隱藏)
    true, //明細刪除(控制按鈕顯示或隱藏)
    [
      {
        field: "FUND_FUND",
        width: "100px",
        header: "基金別代碼",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details2DataHook.fields[rowIdx]?.FUND_FUND}
              control={masterHookForm.control}
              name={`detailsData2.[${rowIdx}].FUND_FUND`}
              rules={{
                required: { value: true, message: "【基金別代碼】不可空白!" },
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
                      disabled={false}
                    />
                  </div>
                </div>
              )}
            />
          );
        },
      },
      {
        field: "AFUND_NAME",
        width: "250px",
        header: "基金別名稱",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details2DataHook.fields[rowIdx]?.AFUND_NAME}
              name={`detailsData2.[${rowIdx}].AFUND_NAME`}
              rules={{
                required: {
                  value: true,
                  message: "【基金別名稱】不可空白!",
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
    details2DataHook,
    details2DataHookKeyName,
    masterHookForm,
    details
  );
  //(選)如果有選擇資料的功能，必須要宣告下面2行
  const [detailSelections2, setDetailSelections2] = useState([]);
  const onDetailsSelectionChange2 = (selections) => {
    setDetailSelections2([...selections]);
  };

  const printPreview = () => {
    const searchData = searchHookForm.getValues("searchData");
    _doExpXLS(
      searchData,
      COMMONREQUEST(progNo),
      "PREVIEW",
      events.printing,
      events.printingError
    );
  };

  return (
    <>
      <MDLayout
        title={`9.2.1.使用者帳號維護(SYSPAS010)`}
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
        detailsDataHooks={[
          details0DataHook,
          details1DataHook,
          details2DataHook,
        ]}
        details={details}
        setDetails={setDetails}
      >
        {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
        <MDLayout.rightNavBtn>
          {
            <>
              <div className="btn-section col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                {/* <button
                  className={"web-btn btn-main "}
                  onClick={() => printPreview()}
                >
                  <FontAwesomeIcon icon={faFileExcel}></FontAwesomeIcon>
                  <span>匯出Excel</span>
                </button> */}
              </div>
            </>
          }
        </MDLayout.rightNavBtn>

        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MDLayout.panelGridMaster>{<></>}</MDLayout.panelGridMaster>

        <MDLayout.panelMaster>
          <div className="grid grid-cols-12">
            <Controller
              control={masterHookForm.control}
              name="editRow.PASS_CODE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="ccol-span-3 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label">區分</label>
                  </div>
                  <div className="col-span-2 content-center">
                    <RadioGroup
                      id="editRow.PASS_CODE"
                      items={[
                        { KEY: "0", DESC: "使用者" },
                        { KEY: "1", DESC: "群組" },
                      ]}
                      selectedValue={value ?? ""}
                      onSelectedValue={(selectedValue) => {
                        onChange(selectedValue);
                      }}
                    />
                  </div>
                </>
              )}
            />
            {masterHookForm.getValues("editRow.PASS_CODE") == 0 ? (
              <Controller
                control={masterHookForm.control}
                name="editRow.DEL_CD"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <label className="control-label">狀態</label>
                    </div>
                    <div className="col-span-2 content-center">
                      <RadioGroup
                        id="editRow.DEL_CD"
                        items={[
                          { KEY: "0", DESC: "正常" },
                          { KEY: "1", DESC: "停用" },
                        ]}
                        selectedValue={value ?? ""}
                        onSelectedValue={(selectedValue) => {
                          onChange(selectedValue);
                        }}
                      />
                    </div>
                  </>
                )}
              />
            ) : (
              ""
            )}
          </div>

          <div className="grid grid-cols-12 mb-1">
            {masterHookForm.getValues("editRow.PASS_CODE") == 0 ? (
              <Controller
                control={masterHookForm.control}
                name="editRow.PASS_NO"
                rules={{
                  required: {
                    value:
                      masterHookForm.getValues("editRow.PASS_CODE") == 0
                        ? true
                        : false,
                    message: "【帳號】不可空白!",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                      <label className="control-label required-label">
                        帳號
                      </label>
                    </div>
                    <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled={status == "2"}
                      />
                    </div>
                  </>
                )}
              />
            ) : (
              <Controller
                control={masterHookForm.control}
                name="editRow.PASS_NO"
                rules={{
                  required: {
                    value:
                      masterHookForm.getValues("editRow.PASS_CODE") == 1
                        ? true
                        : false,
                    message: "【群組代號】不可空白!",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                      <label className="control-label required-label">
                        群組代號
                      </label>
                    </div>
                    <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled={status == "2"}
                      />
                    </div>
                  </>
                )}
              />
            )}
            {masterHookForm.getValues("editRow.PASS_CODE") == 0 ? (
              <Controller
                control={masterHookForm.control}
                name="editRow.PASS_WD"
                rules={{
                  required: {
                    value:
                      masterHookForm.getValues("editRow.PASS_CODE") == 0
                        ? true
                        : false,
                    message: "【密碼】不可空白!",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                      <label className="control-label required-label">
                        密碼
                      </label>
                    </div>
                    <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        isMask
                        maskFrom={1}
                        maskCnt={30}
                      />
                    </div>
                  </>
                )}
              />
            ) : (
              ""
            )}
          </div>
          {masterHookForm.getValues("editRow.PASS_CODE") == 0 ? (
            <Controller
              control={masterHookForm.control}
              name="editRow.PASS_NA"
              rules={{
                required: {
                  value:
                    masterHookForm.getValues("editRow.PASS_CODE") == 0
                      ? true
                      : false,
                  message: "【姓名】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">姓名</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </div>
              )}
            />
          ) : (
            <Controller
              control={masterHookForm.control}
              name="editRow.PASS_NA"
              rules={{
                required: {
                  value:
                    masterHookForm.getValues("editRow.PASS_CODE") == 1
                      ? true
                      : false,
                  message: "【群組名稱】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      群組名稱
                    </label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </div>
              )}
            />
          )}
          {masterHookForm.getValues("editRow.PASS_CODE") == 0 ? (
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="editRow.DPD_NO"
                rules={{
                  required: {
                    value: false,
                    message: "【單位】不可空白!",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                      <label className="control-label">單位</label>
                    </div>
                    <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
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
                name="editRow.ROS_NO"
                rules={{
                  required: {
                    value: false,
                    message: "【職稱】不可空白!",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                      <label className="control-label">職稱</label>
                    </div>
                    <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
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
          ) : (
            ""
          )}
          {masterHookForm.getValues("editRow.PASS_CODE") == 0 ? (
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="editRow.E_MAIL"
                rules={{
                  required: {
                    value: false,
                    message: "【EMAIL】不可空白!",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                      <label className="control-label required-label">
                        EMAIL
                      </label>
                    </div>
                    <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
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
                name="editRow.TEL_M"
                rules={{
                  required: {
                    value: false,
                    message: "【電話】不可空白!",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                      <label className="control-label">電話</label>
                    </div>
                    <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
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
          ) : (
            ""
          )}
          {masterHookForm.getValues("editRow.PASS_CODE") == 0 ? (
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="editRow.EMP_NO"
                rules={{
                  required: {
                    value: false,
                    message: "【IP位址】不可空白!",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                      <label className="control-label">IP位址</label>
                    </div>
                    <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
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
                name="editRow.SPE_CODE"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-2 xl:col-span-2 col-start-10 sm:col-start-10 md:col-start-11 lg:col-start-7 xl:col-start-7 ml-[-20px] flex items-center">
                      <Checkbox
                        text="帳號管理者"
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
          ) : (
            ""
          )}
          <div className="py-4">
            <div className="btn-group flex gap-1">
              <button
                className={`p-2 text-lg font-semibold ${
                  tabIndex === 0 ? "bg-amber-100" : "bg-white"
                } ${tabIndex === 0 ? "" : "hover:bg-slate-300"}  rounded-t-md`}
                onClick={() => setTabIndex(0)}
              >
                程式
              </button>
              <button
                className={`p-2 text-lg font-semibold ${
                  tabIndex === 2 ? "bg-amber-100" : "bg-white"
                } ${tabIndex === 2 ? "" : "hover:bg-slate-300"}  rounded-t-md`}
                onClick={() => setTabIndex(2)}
              >
                基金別
              </button>
              <button
                className={`p-2 text-lg font-semibold ${
                  tabIndex === 1 ? "bg-amber-100" : "bg-white"
                } ${tabIndex === 1 ? "" : "hover:bg-slate-300"}  rounded-t-md`}
                onClick={() => setTabIndex(1)}
              >
                群組
              </button>
            </div>

            {tabIndex === 0 && (
              <div className="bg-amber-100 p-4">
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
                    <QuBtn
                      sender="btnInsMD1"
                      quModalCallbackedEvent={events.quModalCallbacked}
                      quModalCallbackingEvent={events.quModalCallbacking}
                      isMultiSelect
                      btnElement={
                        <button
                          type="button"
                          id="btnBatchIns_D1"
                          className="ml-1 btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2"
                        >
                          <FontAwesomeIcon icon={faCirclePlus} />
                          批次新增
                        </button>
                      }
                    >
                      <IFAS090F />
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
                        selectable
                        selectionMode="checkbox"
                        onSelectionChange={onDetailsSelectionChange}
                        selection={detailSelections}
                        events={gridDetails[0].events} //新增後讓捲軸跳動
                      />
                    )}
                  />
                </div>
              </div>
            )}

            {tabIndex === 1 && (
              <div className="bg-amber-100 p-4">
                <div className="gridDetailToolbar mt-5 mb-0 flex items-center">
                  <div className="btn-group btn-group-sm">
                    <button
                      type="button"
                      id="btnIns_D1"
                      className="btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2 !mr-1"
                      onClick={() =>
                        _doInsDetailRow(
                          2,
                          status,
                          gridDetails,
                          events.detailInsertingEvent,
                          events.detailInsertedEvent,
                          (dataIndex, l_newRow) => {
                            details1DataHook.append(l_newRow);
                          },
                          null,
                          detailsData1,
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
                          2,
                          status,
                          events.multiDetailDeletingEvent,
                          events.multiDetailDeletedEvent,
                          detailSelections1,
                          setDetailSelections1,
                          detailsData1,
                          details1DataHook.remove
                        );
                      }}
                    >
                      <FontAwesomeIcon icon={faMinus} />
                      刪除
                    </button>
                    <button
                      type="button"
                      id="btnBatchIns_D1"
                      className="ml-1 btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2"
                      onClick={() => COPY_VOUCH()}
                    >
                      <FontAwesomeIcon icon={faCirclePlus}></FontAwesomeIcon>
                      <span className="hidden md:hidden lg:inline">拷貝</span>
                    </button>
                  </div>
                </div>
                <div className="gridDetailPanel ">
                  <Controller
                    control={masterHookForm.control}
                    name="detailsData1"
                    render={({ field: { value } }) => (
                      <DataTable
                        columns={gridDetails[1].columnDefs}
                        value={value}
                        scrollable
                        scrollHeight={"450px"}
                        selectable
                        selectionMode="checkbox"
                        onSelectionChange={onDetailsSelectionChange1}
                        selection={detailSelections1}
                        events={gridDetails[1].events} //新增後讓捲軸跳動
                      />
                    )}
                  />
                </div>
              </div>
            )}

            {tabIndex === 2 && (
              <div className="bg-amber-100 p-4">
                <div className="gridDetailToolbar mt-5 mb-0 flex items-center">
                  <div className="btn-group btn-group-sm">
                    <button
                      type="button"
                      id="btnIns_D2"
                      className="btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2 !mr-1"
                      onClick={() =>
                        _doInsDetailRow(
                          1,
                          status,
                          gridDetails,
                          events.detailInsertingEvent,
                          events.detailInsertedEvent,
                          (dataIndex, l_newRow) => {
                            details2DataHook.append(l_newRow);
                          },
                          null,
                          detailsData2,
                          details
                        )
                      }
                    >
                      <FontAwesomeIcon icon={faPlus} />
                      新增
                    </button>
                    <button
                      type="button"
                      id="btnDel_D2"
                      className="btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2"
                      onClick={() => {
                        _doDelMutiDetailRow(
                          1,
                          status,
                          events.multiDetailDeletingEvent,
                          events.multiDetailDeletedEvent,
                          detailSelections2,
                          setDetailSelections2,
                          detailsData2,
                          details2DataHook.remove
                        );
                      }}
                    >
                      <FontAwesomeIcon icon={faMinus} />
                      刪除
                    </button>
                    <QuBtn
                      sender="btnInsMD2"
                      quModalCallbackedEvent={events.quModalCallbacked}
                      quModalCallbackingEvent={events.quModalCallbacking}
                      isMultiSelect
                      btnElement={
                        <button
                          type="button"
                          id="btnBatchIns_D2"
                          className="ml-1 btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2"
                        >
                          <FontAwesomeIcon icon={faCirclePlus} />
                          批次新增
                        </button>
                      }
                    >
                      <IFAS100F />
                    </QuBtn>
                  </div>
                </div>
                <div className="gridDetailPanel ">
                  <Controller
                    control={masterHookForm.control}
                    name="detailsData2"
                    render={({ field: { value } }) => (
                      <DataTable
                        columns={gridDetails[2].columnDefs}
                        value={value}
                        scrollable
                        scrollHeight={"450px"}
                        selectable
                        selectionMode="checkbox"
                        onSelectionChange={onDetailsSelectionChange2}
                        selection={detailSelections2}
                        events={gridDetails[2].events} //新增後讓捲軸跳動
                      />
                    )}
                  />
                </div>
              </div>
            )}
          </div>
        </MDLayout.panelMaster>
        {/* 查詢的Search Panel panelSearch */}
        <MDLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.PASS_NO"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title pr-4">
                    <label className={`control-label`}>帳號</label>
                  </div>
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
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
              name="searchData.PASS_NA"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title pr-4">
                    <label className={`control-label`}>姓名</label>
                  </div>
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-4">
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
              name="searchData.DEL_CD"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title pr-4">
                    <label className={`control-label`}>狀態</label>
                  </div>
                  <div className="flex items-center col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-2 xl:col-span-4">
                    <RadioGroup
                      items={[
                        { KEY: "0", DESC: "正常" },
                        { KEY: "1", DESC: "停用" },
                      ]}
                      selectedValue={value}
                      onSelectedValue={onChange}
                      className="flex gap-5"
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
