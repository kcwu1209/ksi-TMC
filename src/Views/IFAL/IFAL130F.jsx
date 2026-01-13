/**
 * 程式名稱：7.1.6 資產改良作業
 * 系統代號：IFAL130F
 * 作    者：張俊寓
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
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
import { faMinus, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { _doDelMutiDetailRow } from "../../Layout/mylib";
import DropDown from "../../Component/DropDown";
import { DatePicker } from "../../Component/Calendar";
import IFAL120Q from "./IFAL120Q";
import { QuBtn } from "../../Component/QuModal";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuOther } from "../../Common/Const";
import { set } from "lodash-es";
const Index = () => {
  const progNo = "IFAL120F";
  const columnDefs = [
    {
      field: "LEHM_DATE",
      width: "150px",
      header: "建檔日期",
    },
    {
      field: "LEHM_CODE",
      width: "150px",
      header: "單據號碼",
    },
    {
      field: "LEHM_EHTYPE",
      width: "100px",
      header: "類別",
    },
  ];

  const [opData, setOpData] = useState([]);
  const [status, setStatus] = useState(KsiEnum.status.browse);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});
  const masterHookForm = useForm();
  const searchHookForm = useForm();
  const editRow = masterHookForm.getValues("editRow");
  const searchData = searchHookForm.getValues("searchData");
  const [details, setDetails] = useState([]);
  const [searchValue, setSearchValue] = useState({
    LEHM_CMP: "",
    LEHM_DATE_S: "",
    LEHM_DATE_E: "",
  });
  const check = masterHookForm.watch("editRow.LARM_ADATE");
  const btnTypes = masterHookForm.watch("editRow.LARM_ADATE")
    ? [0, 1, 2, 3, 4, 5, 11]
    : [0, 1, 2, 3, 4, 5, 9, 8, 11];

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
    const newRowIdx = detailsData?.length;
    const newItemNo = detailInsertingEvent({ index });
    const l_newRow = { ITEMNO: newItemNo };
    appendFunc(newRowIdx, l_newRow);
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

  let gridDetails = [];
  const details0DataHookKeyName = "uid";
  const details0DataHook = useFieldArray({
    control: masterHookForm.control,
    name: "detailsData0",
    keyName: details0DataHookKeyName,
  });
  const detailsData0 = masterHookForm.watch("detailsData0");
  const events = {
    inited: () => {
      searchHookForm.setValue("searchData.LARM_BILLTYPE", "0");
    },

    searching: () => {},

    searched: () => {
      setSearchValue({
        LEHM_CMP: searchData.LEHM_CMP,
        LEHM_DATE_E: searchData.LEHM_DATE_E,
        LEHM_DATE_S: searchData.LEHM_DATE_S,
      });
    },
    searched_error: () => {},
    inserted: () => {
      masterHookForm.setValue("editRow.LEHM_CMP", searchData.LEHM_CMP);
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
        a_arg.oldRow.LAST_CMP = masterHookForm.getValues("editRow.LEHM_CMP");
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
            `detailsData0.[${rowIdx}].LEHD_NO`,
            row.LAST_NO
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LEHD_NA`,
            row.LAST_NA
          );

          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LEHD_GET_DATE`,
            row.LAST_GET_DATE
          );
          masterHookForm.setValue(
            `detailsData0.[${rowIdx}].LEHD_USE_YEAR`,
            row.LAST_USEFUL_MONS
          );
          rowIdx++;
        });
      }
    },
  };

  /**
   * 特定查詢: 取得審核時間
   */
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

  addDetails(
    gridDetails,
    true,
    false,
    true,
    [
      {
        field: "LEHD_NO",
        width: "200px",
        header: "資產編號",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              key={rawData.LCD_AST_NO}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].LEHD_NO`}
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
        field: "LEHD_NA",
        width: "200px",
        header: "資產名稱",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              key={rawData.LCD_NA}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].LEHD_NA`}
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
        field: "LEHD_GET_DATE",
        width: "200px",
        header: "取得日期",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              key={rawData.LCD_YYYYMM}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].LEHD_DATE`}
              rules={{
                required: { value: true, message: "【取得日期】不可空白!" },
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
        field: "LEHD_USE_YEAR",
        width: "200px",
        header: "耐用年數(年)",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              key={rawData.LCD_USE_YR}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].LCD_USE_YR`}
              rules={{
                required: { value: true, message: "【耐用年數】不可空白!" },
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
        field: "LEHD_AMT",
        width: "200px",
        header: "改良或修理金額",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              key={rawData.LCD_REPAIR_AMT}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].LEHD_AMT`}
              rules={{
                required: {
                  value: true,
                  message: "【改良或修理金額】不可空白!",
                },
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
        field: "LEHD_EH_DATE",
        width: "200px",
        header: "改良或修理日期",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              key={rawData.LCD_REPAIR_DATE}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].LEHD_EH_DATE`}
              rules={{
                required: {
                  value: true,
                  message: "【改良或修理日期】不可空白!",
                },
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
  const [detailSelections, setDetailSelections] = useState([]);
  const onDetailsSelectionChange = (selections) => {
    setDetailSelections([...selections]);
  };
  return (
    <>
      <MDLayout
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
          <>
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
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 control-title">
              <label className="control-label">單位別</label>
            </div>
            <div className="col-span-4">
              <DropDown
                value={searchValue.LEHM_CMP ?? ""}
                setValue={setSearchValue}
                data={opData?.DL_FUND_USER_ALL ?? []}
                disabled
              />
            </div>
          </div>
          <div className="grid grid-cols-12 mb-3">
            <div className="col-span-2 control-title">
              <label className="control-label">建檔日期</label>
            </div>
            <div className="col-span-4 flex justify-center items-center gap-10">
              <DatePicker
                value={searchValue.LEHM_DATE_S}
                setValue={setSearchValue}
                disabled
              />
              ~
              <DatePicker
                value={searchValue.LEHM_DATE_E}
                setValue={setSearchValue}
                disabled
              />
            </div>
          </div>
        </MDLayout.panelGridMaster>

        <MDLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LEHM_CMP"
              rules={{
                required: { value: false, message: "【單位別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 lg:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      單位別
                    </label>
                  </div>
                  <div className="col-span-10 lg:col-span-3">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData?.DL_LEHM_CMP ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LEHM_CODE"
              rules={{
                required: { value: false, message: "【單據號碼】不可空白!" },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 lg:col-span-2 control-title">
                    <label className="control-label">單據號碼</label>
                  </div>
                  <div className="col-span-10 lg:col-span-3 ">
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
              name="editRow.LEHM_DATE"
              rules={{
                required: { value: false, message: "【建檔日期】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 lg:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      建檔日期
                    </label>
                  </div>
                  <div className=" col-span-10 lg:col-span-3">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LEHM_EHTYPE"
              rules={{
                required: { value: false, message: "【類別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 lg:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">類別</label>
                  </div>
                  <div className=" col-span-10 lg:col-span-3">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_GET_EHTYPE ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LEHM_DEPT"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className=" col-span-2  lg:col-span-2  control-title">
                    <label className="control-label">承辦部門</label>
                  </div>
                  <div className=" col-span-10 lg:col-span-3 ">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData?.DL_LEHM_DEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LEHM_PNO"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 lg:col-span-2 control-title">
                    <label className="control-label">承辦人員</label>
                  </div>
                  <div className="col-span-10 lg:col-span-3">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData?.DL_LEHM_PNO ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LEHM_MEMO"
              rules={{
                maxLength: { value: 300, message: "超過300字" },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 lg:col-span-2  control-title">
                    <label className="control-label">備註說明</label>
                  </div>
                  <div className="col-span-10 lg:col-span-8 ">
                    <textarea
                      value={value ?? ""}
                      onChange={onChange}
                      rows={5}
                      style={{
                        width: "100%",
                        borderRadius: "5px",
                        border: "1px solid #999",
                        resize: "both",
                        padding: "5px",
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
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 lg:col-span-2 control-title">
                    <label className="control-label">審核日期</label>
                  </div>
                  <div className="col-span-4 lg:col-span-1">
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
              name="editRow.LARM_ANO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 lg:col-span-1  control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">審核人員</label>
                  </div>
                  <div className="col-span-4 lg:col-span-1">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData?.DL_LARM_ANO ?? []}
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
                  <div className="col-span-2 lg:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">過帳日期</label>
                  </div>
                  <div className="col-span-4 lg:col-span-1">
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
                  <div className="col-span-2 lg:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">過帳人員</label>
                  </div>
                  <div className="col-span-4 lg:col-span-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_LARM_BNO ?? []}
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
              name="searchData.LEHM_CMP"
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
                  name="searchData.LEHM_DATE_S"
                  rules={{
                    required: {
                      value: false,
                      message: "【單據日期】不可空白!",
                    },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LEHM_DATE_E") &&
                          value >
                            searchHookForm.getValues("searchData.LEHM_DATE_E")
                        ) {
                          return "單據日期起不可大於迄";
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
                  name="searchData.LEHM_DATE_E"
                  rules={{
                    required: {
                      value: false,
                      message: "【單據日期】不可空白!",
                    },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LEHM_DATE_S") &&
                          value <
                            searchHookForm.getValues("searchData.LEHM_DATE_S")
                        ) {
                          return "單據日期迄不可小於起";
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
              name="searchData.LEHM_BILLTYPE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">單據種類</label>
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
