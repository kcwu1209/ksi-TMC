/**
 * 程式名稱：資產借出作業
 * 系統代號：IFAL140F
 * 作    者：張俊寓
 * 日    期：2025/02/10
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 * 2025/02/21  張俊寓      版型調整為MD
 */

import { useState, useEffect, useCallback } from "react";
import { useForm, Controller, useFieldArray, set } from "react-hook-form";
import MDLayout from "../../Layout/MD_Layout";
import { KsiEnum } from "../../Common/Config";
import Input from "../../Component/Input";
import DropDown from "../../Component/DropDown";
import { DatePicker } from "../../Component/Calendar";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { addDetails } from "../../Common/Function";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faMinus } from "@fortawesome/free-solid-svg-icons";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuOther } from "../../Common/Const";
import swal from "../../Common/SweetAlert";
import DataTable from "../../Component/Datatable";
import { _doDelMutiDetailRow, _doInsDetailRow } from "../../Layout/mylib";
import { QuBtn } from "../../Component/QuModal";
import IFAL120Q from "./IFAL120Q";
import RadioGroup from "../../Component/Radio";

const Index = () => {
  const progNo = "IFAL140F";
  const details0DataHookKeyName = "uid";
  const columnDefs = [
    {
      field: "LLDM_DATE",
      width: "8rem",
      header: "借出日期",
    },
    {
      field: "LLDM_BILLNO",
      width: "12rem",
      header: "單據號碼",
    },
    {
      field: "LLDM_KEEP_DEPT",
      width: "10rem",
      header: "保管部門",
    },
    {
      field: "LLDM_KEEP_ID",
      width: "10rem",
      header: "保管人員",
    },
    {
      field: "LLDM_TNO",
      width: "12rem",
      header: "對象名稱",
    },
  ];

  const masterHookForm = useForm();
  const searchHookForm = useForm();
  const check = masterHookForm.watch("editRow.LLDM_ADATE");
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  const btnTypes = check
    ? [0, 1, 2, 3, 4, 5, 11]
    : [0, 1, 2, 3, 4, 5, 9, 8, 11];
  const detailSelectedData = masterHookForm.watch("detailsSelected.0");
  const detailsData0 = masterHookForm.watch("detailsData0");
  const [selection, setSelection] = useState({});
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");
  const details0DataHook = useFieldArray({
    control: masterHookForm.control,
    name: "detailsData0",
    keyName: details0DataHookKeyName,
  });
  const [opData, setOpData] = useState({});
  const [status, setStatus] = useState(KsiEnum.status.browse);
  const [rowData, setRowData] = useState([]);
  const [details, setDetails] = useState([]);
  const [detailSelections, setDetailSelections] = useState([]);
  const [detailTableSelections, setDetailTableSelections] = useState([]);
  const [detailSelectedRowIdx, setDetailSelectedRowIdx] = useState(-1);

  // 在Init/Search中取得搜尋值
  const [searchValue, setSearchValue] = useState({
    LLDM_CMP: "",
    LLDM_DATE_S: "",
    LLDM_DATE_E: "",
  });

  const events = {
    inited: () => {
      searchHookForm.setValue("searchData.LLDM_BILLTYPE", "0");
    },
    searched: () => {
      // 查詢後代入查詢主頁
      // 單位別
      masterHookForm.setValue(
        "masterData.LLDM_CMP",
        searchHookForm.getValues("searchData.LLDM_CMP")
      );
      setSearchValue({
        LLDM_CMP: searchData.LLDM_CMP,
        LLDM_DATE_S: searchData.LLDM_DATE_S,
        LLDM_DATE_E: searchData.LLDM_DATE_E,
      });
      // 借出日期
    },
    inserted: () => {},
    quModaling: (arg) => {
      if (arg.sender === "GET_NO".toUpperCase()) {
        arg.oldRow = {};
        arg.oldRow.LAST_CMP = masterHookForm.getValues("editRow.LLDM_CMP");
      }
    },
    quModalCallbacked: (arg) => {
      if (
        arg.dst &&
        typeof arg.dst === "string" &&
        arg.dst === "GET_NO".toUpperCase()
      ) {
        const rowIdx = Array.isArray(detailsData0) ? detailsData0.length : 0;
        arg.rows.forEach((row) => {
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
            `detailsData0.[${rowIdx}].LLDD_NO`,
            row.LAST_NO
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LLDD_NA`,
            row.LAST_NA
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LLDD_SPEC`,
            row.LAST_SPEC
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LLDD_UNIT`,
            row.LAST_UNIT
          );
        });
      }
    },
  };
  let gridDetails = [];
  addDetails(
    gridDetails,
    true,
    false,
    true,
    [
      {
        field: "LLDD_NO",
        width: "200px",
        header: "資產編號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.LLDD_NO}
              name={`detailsData0.[${rowIdx}].LLDD_NO`}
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
                        type="text"
                        value={value ?? ""}
                        setValue={onChange}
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
        field: "LLDD_NA",
        width: "250px",
        header: "資產名稱",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.LLDD_NA}
              name={`detailsData0.[${rowIdx}].LLDD_NA`}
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
                        type="text"
                        value={value ?? ""}
                        setValue={onChange}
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
        field: "LLDD_SPEC",
        width: "225px",
        header: "型號規格",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.LLDD_SPEC}
              name={`detailsData0.[${rowIdx}].LLDD_SPEC`}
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
                        type="text"
                        value={value ?? ""}
                        setValue={onChange}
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
        field: "LLDD_UNIT",
        width: "80px",
        header: "單位",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.LLDD_UNIT}
              name={`detailsData0.[${rowIdx}].LLDD_UNIT`}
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
                        type="text"
                        value={value ?? ""}
                        setValue={onChange}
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
        field: "LLDD_PREDATE",
        width: "150px",
        header: "預定歸還日期",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              key={rawData.LLDD_PREDATE}
              name={`detailsData0.[${rowIdx}].LLDD_PREDATE`}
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
    ],
    events.detailDeletingEvent,
    events.detailDeletedEvent,
    events.detailCopyingEvent,
    events.detailCopyedEvent,
    details0DataHook,
    details0DataHookKeyName,
    masterHookForm,
    details
  );

  /**
   * 細節資料表選擇
   */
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
        if (Object.prototype.hasOwnProperty.call(value, key)) {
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

  /**
   * 取得「審核時間」特定查詢
   */
  const GET_LLDM_ADATE_ANO = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_LLDM__ADATE_ANO";
    doQuOther(progNo, l_delta)
      .then((res) => {
        if (!res || !res.rtn_Row) {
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
          .then((swalRes) => {
            if (swalRes.isConfirmed) {
              // 設定審核時間與審核編號
              masterHookForm.setValue(
                "editRow.LLDM_ADATE",
                res.rtn_Row.LLDM_ADATE
              );
              masterHookForm.setValue("editRow.LLDM_ANO", res.rtn_Row.LLDM_ANO);
              events.doSave();
            }
          });
      })
      .catch((error) => {
        console.error("取得審核時間失敗:", error);
      });
  };

  const CHG_DEPT = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "CHG_ASSET_PERSONDL";
    l_delta.oldRow["DEPT"] = editRow.LLDM_KEEP_DEPT;
    doQuOther(progNo, l_delta)
      .then((result) => {
        const updatedOpData = {
          ...opData,
          DL_LLDM_KEEP_ID: result.DL_LLDM_KEEP_ID,
        };
        setOpData(updatedOpData);
        if (
          result.DL_LLDM_KEEP_ID.length !== 0 &&
          !updatedOpData.DL_LLDM_KEEP_ID.find(
            (item) => item.KEY === editRow.DL_LLDM_KEEP_ID
          )
        ) {
          masterHookForm.setValue(
            "editRow.LLDM_KEEP_ID",
            updatedOpData.DL_LLDM_KEEP_ID[0].KEY
          );
        } else if (editRow.DL_LLDM_KEEP_ID == null) {
          masterHookForm.setValue(
            "editRow.LLDM_KEEP_ID",
            updatedOpData.DL_LLDM_KEEP_ID[0].key
          );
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
        title="資產借出作業(IFAL140F)"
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
        {/* Master Search Panel 會渲染在查詢主頁 */}
        <MDLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 control-title">
              <label className="control-label">單位別</label>
            </div>
            <div className="col-span-2">
              <DropDown
                value={searchValue?.LLDM_CMP ?? ""}
                setValue={setSearchValue}
                data={opData?.DL_LLDM_CMP ?? []}
                disabled
              />
            </div>
          </div>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 control-title">
              <label className="control-label">借出日期</label>
            </div>
            <div className="col-span-2">
              <DatePicker
                value={searchValue?.LLDM_DATE_S ?? ""}
                setValue={setSearchValue}
                disabled
              />
            </div>
            <div className="col-span-1 flex justify-center items-center">
              <label className="">~</label>
            </div>
            <div className="col-span-2 flex">
              <DatePicker
                value={searchValue?.LLDM_DATE_E ?? ""}
                setValue={setSearchValue}
                disabled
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
                GET_LLDM_ADATE_ANO();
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

        {/* Insert/Edit Panel 會渲染在新增/編輯頁 */}
        <MDLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            {/* 單位別 controller 必填 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.LLDM_CMP"
              rules={{
                required: { value: true, message: "【單位別】不可空白!" },
              }}
              render={({
                field: { value, onChange },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      單位別
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LLDM_CMP ?? []}
                    />
                  </div>
                </>
              )}
            />
            {/* 單據號碼 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.LLDM_BILLNO"
              render={({ field: { value, onChange } }) => {
                return (
                  <>
                    <div className="col-span-2 control-title">
                      <label className="control-label">單據號碼</label>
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
                );
              }}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            {/* 借出日期controller 必填 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.LLDM_DATE"
              rules={{
                required: { value: true, message: "【借出日期】不可空白!" },
              }}
              render={({
                field: { value, onChange },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      借出日期
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DatePicker value={value} setValue={onChange} />
                  </div>
                </>
              )}
            />
          </div>

          <div className="grid grid-cols-12 mb-1">
            {/* 保管部門 controller 非必填 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.LLDM_KEEP_DEPT"
              render={({ field: { value, onChange } }) => (
                <>
                  <div className="col-span-2 control-title">
                    <label className="control-label">保管部門</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData?.DL_LLDM_KEEP_DEPT ?? []}
                      onChange={() => CHG_DEPT()}
                    />
                  </div>
                </>
              )}
            />
            {/* 保管人員 Controller 非必填 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.LLDM_KEEP_ID"
              render={({ field: { value, onChange } }) => (
                <>
                  <div className="col-span-2 control-title">
                    <label className="control-label">保管人員</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData?.DL_LLDM_KEEP_ID ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            {/* 對象名稱 controller 非必填 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.LLDM_TNO"
              render={({ field: { value, onChange } }) => (
                <>
                  <div className="col-span-2 control-title">
                    <label className="control-label">對象名稱</label>
                  </div>
                  <div className="col-span-3">
                    <Input value={value} setValue={onChange} type="text" />
                  </div>
                </>
              )}
            />
            {/* 聯絡電話 controller 非必填 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.LLDM_TNOTEL"
              render={({ field: { value, onChange } }) => (
                <>
                  <div className="col-span-2 control-title">
                    <label className="control-label">聯絡電話</label>
                  </div>
                  <div className="col-span-3">
                    <Input value={value} setValue={onChange} type="text" />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LLDM_ADATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 lg:col-span-2 control-title">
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
              name="editRow.LLDM_ANO"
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
            <Controller
              control={masterHookForm.control}
              name="editRow.LLDM_BDATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 lg:col-span-2 control-title">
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
              name="editRow.LLDM_BNO"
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

        {/* Search Modal 會渲染在查詢彈窗 */}
        <MDLayout.panelSearch>
          <div className=" w-[200px] md:w-[600px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="searchData.LLDM_CMP"
                rules={{
                  required: { value: true, message: "【單位別】不可為空" },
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
                          data={opData?.QL_LLDM_CMP ?? []}
                        />
                      </div>
                    </>
                  );
                }}
              />
            </div>

            <div className="grid grid-cols-12 mb-1">
              <div className="col-span-4 control-title">
                <label className={`control-label required-label`}>
                  借出日期
                </label>
              </div>
              <div className="col-span-6 grid grid-cols-12">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.LLDM_DATE_S"
                  rules={{
                    required: { value: true, message: "【借出日期】不可為空" },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LLDM_DATE_E") &&
                          value >
                            searchHookForm.getValues("searchData.LLDM_DATE_E")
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
                  name="searchData.LLDM_DATE_E"
                  rules={{
                    required: { value: true, message: "【借出日期】不可為空" },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LLDM_DATE_S") &&
                          value <
                            searchHookForm.getValues("searchData.LLDM_DATE_S")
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
                name="searchData.LLDM_BILLTYPE"
                render={({ field: { onChange, value } }) => {
                  return (
                    <>
                      <div className="col-span-4 control-title">
                        <label className="control-label">單據狀態</label>
                      </div>
                      <div className="col-span-6 w-full flex flex-wrap items-center">
                        <RadioGroup
                          items={[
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
                          ]}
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
