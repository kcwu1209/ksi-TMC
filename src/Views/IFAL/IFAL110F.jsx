/**
 * 程式名稱：7.1.1 資產主檔維護
 * 系統代號：IFAL110F
 * 作    者：張俊寓
 * 日    期：2024/12/06
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useRef } from "react";
import { useForm, Controller, set } from "react-hook-form";
// Layout
import MLayout from "../../Layout/M_Layout";
// Ｃommon
import swal from "../../Common/SweetAlert";
import { KsiEnum } from "../../Common/Config";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { IsRequired, getDateValidation, isEmpty } from "../../Common/Function";
// Component
import Input from "../../Component/Input";
import DropDown from "../../Component/DropDown";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { DatePicker } from "../../Component/Calendar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";

const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAL110F";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "LAST_NO",
      width: "5rem",
      header: "資產編號",
    },
    {
      field: "LAST_NA",
      width: "7rem",
      header: "資產名稱",
    },
    {
      field: "LAST_KIND",
      width: "7rem",
      header: "資產類別",
    },
    {
      field: "LAST_USE_DEPT",
      width: "7rem",
      header: "使用部門",
    },
    {
      field: "LAST_KEEP_DEPT",
      width: "7rem",
      header: "保管部門",
    },
    {
      field: "LAST_KEEP_NA",
      width: "5rem",
      header: "保管人",
    },
    {
      field: "LAST_LOCATION",
      width: "10rem",
      header: "存放地點",
    },
    {
      field: "LAST_PLACE",
      width: "10rem",
      header: "存放位置",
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
  const statusRef = useRef(KsiEnum.status.browse);
  const setStatusRef = (value) => {
    statusRef.current = value;
  };
  //(必要) hookform
  const masterHookForm = useForm();
  //(必要) hookform
  const searchHookForm = useForm();
  const [selection, setSelection] = useState({});
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");

  // 在Init/Search中取得搜尋值
  const [cmpKey, setCmpKey] = useState("");

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      setCmpKey(a_arg.searchData.LAST_CMP);
    },
    scrolled: () => {},
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: () => {
      // 查詢後代入查詢主頁
      // 單位別
      masterHookForm.setValue(
        "masterData.LAST_CMP",
        searchHookForm.getValues("searchData.LAST_CMP")
      );
    },
    searching: () => {},
    searched_error: () => {},
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {
      masterHookForm.setValue("editRow.LAST_GET_QTY", 1);
    },
    posting: () => {},
    posted_error: () => {},
    detailInsertedEvent: () => {},
    detailInsertingEvent: () => {},
    deleted: () => {},
    deleting: () => {},
    editing: () => {},
    edited: (arg) => {
      quAssetPersonDl(arg);
    },
    goBack: () => {},
    quModaling: (a_arg) => {
      console.log("帶值給quModal彈窗: ", a_arg);
    },
    quModalCallbacked: (a_arg) => {
      if (a_arg) {
        console.log("quModalCallbacked 回傳至頁面的資料", a_arg);
        // 這裡作quModalCallback選取資料的範例。屆時須依正確資料的name打入回傳
        masterHookForm.setValue("editRow.FASM_AST_NO", a_arg.ROWSEQ, {
          shouldValidate: true,
        });
      } else {
        console.log("quModalCallbacked 沒有可帶回的資料");
      }
    },
    quModalCallbacking: () => {},
  };

  const quAssetPersonDl = (arg) => {
    const l_delta = newDeltaQuOther();
    l_delta.name = "GET_ASSET_PERSONDL";

    // 如果提供了 arg，就使用 arg.oldRow，否則使用全域變數 editRow
    const { LAST_CMP, LAST_KEEP_DEPT } = arg?.oldRow || editRow;

    Object.assign(l_delta.oldRow, {
      LAST_CMP: LAST_CMP,
      LAST_KEEP_DEPT: LAST_KEEP_DEPT,
    });

    doQuOther(progNo, l_delta)
      .then((result) =>
        setOpData((prevData) => ({
          ...prevData,
          DL_ASSET_PERSONDL: result.DL_ASSET_PERSONDL,
        }))
      )
      .catch((error) => {
        console.error("Error in quAssetPersonDl:", error);
      });
  };

  return (
    <>
      <MLayout
        title={`資產主檔維護(IFAL110F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        events={events}
        columnDefs={columnDefs}
        selection={selection}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        setOpData={setOpData}
        setStatus={setStatus}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-3">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
              <label className="control-label">單位別</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <DropDown
                value={cmpKey}
                setValue={() => {}}
                data={opData?.QL_LAST_CMP ?? []}
                disabled
              />
            </div>
          </div>
        </MLayout.panelGridMaster>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MLayout.panelMaster>
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-1 mb-3">
            {/* 年月 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_YYYYMM"
              rules={getDateValidation("年月", "yearmonth", true)}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 word-nowrap control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">年月</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      dateType="yearmonth"
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_CMP"
              rules={{
                required: { value: true, message: "【單位別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      單位別
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => {
                        quAssetPersonDl();
                      }}
                      data={opData?.DL_LAST_CMP ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_NO"
              rules={{
                required: { value: true, message: "【資產編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      資產編號
                    </label>
                  </div>
                  <div className="col-span-6 lg:col-span-6">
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
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_KIND"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-6">
                  <div className="col-span-2 lg:col-span-2 control-title">
                    <label className="control-label">資產類別</label>
                  </div>
                  <div className="col-span-10 lg:col-span-10">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LAST_KIND ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_SEQ"
              rules={{
                required: { value: true, message: "【資產序號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      資產序號
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={6}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_NA"
              rules={{
                required: { value: true, message: "【資產名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      資產名稱
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={50}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_MGKIND"
              rules={{
                required: { value: true, message: "【管理區分】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      管理區分
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    {/* TODO: 與pm確認是否由後端傳入opData */}
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => {}}
                      data={[
                        {
                          DESC: "列管",
                          KEY: "1",
                        },
                        {
                          DESC: "列帳",
                          KEY: "2",
                        },
                      ]}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />

            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_SUP_NA"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">廠商名稱</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LAST_SUP_NA ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_BRAND"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">廠牌</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={30}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />

            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_REM1"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 col-span-1 lg:col-span-4">
                  <div className="col-span-4 lg:col-span-3 control-title">
                    <label className="control-label">資產描述</label>
                  </div>
                  <div className="col-span-8 lg:col-span-9">
                    <textarea
                      className="text-black bg-none bg-white  w-full
rounded border-solid border-[1px] focus:border-[2px] border-[#999] focus:border-[#5d8ee5] focus:outline-none focus:bg-white focus:shadow-input-focus
block leading-[1.42857143] pl-2 pr-2 shadow-input disabled:cursor-not-allowed disabled:bg-[#dddddd] disabled:opacity-100"
                      value={value ?? ""}
                      onChange={onChange}
                      rows={4}
                      cols={40}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <div className="col-span-2 grid grid-cols-12 lg:block lg:col-span-2 space-y-1">
              <Controller
                control={masterHookForm.control}
                name="editRow.LAST_WEDATE"
                render={({ field: { onChange, value } }) => (
                  <div className="col-span-6 grid grid-cols-12">
                    <div className="col-span-4 lg:col-span-6 control-title">
                      <label className="control-label">保固迄日</label>
                    </div>
                    <div className="col-span-8 lg:col-span-6">
                      <DatePicker
                        value={value ?? ""}
                        setValue={onChange}
                        disabled={status == KsiEnum.status.edit}
                      />
                    </div>
                  </div>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="editRow.LAST_PRD_SEQ"
                render={({ field: { onChange, value } }) => (
                  <div className="col-span-6 grid grid-cols-12">
                    <div className="col-span-4 lg:col-span-6 control-title">
                      <label className="control-label">憑證序號</label>
                    </div>
                    <div className="col-span-8 lg:col-span-6">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        maxLength={30}
                        disabled={status == KsiEnum.status.edit}
                      />
                    </div>
                  </div>
                )}
              />
            </div>
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_SPEC"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">型號規格</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={30}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            {/* TODO: 需要再確認該欄位的商業邏輯 */}
            {/* <Controller
              control={masterHookForm.control}
              name="editRow.NONE_B"
              rules={{
                required: { value: true, message: "【折舊方式】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      折舊方式
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={[{ KEY: "1", DESC: "直線法" }]}
                    />
                  </div>
                </div>
              )}
            /> */}

            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_STATUS_SDATE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">最近過帳日</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_USE_DEPT"
              rules={{
                required: { value: true, message: "【使用部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      使用部門
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LAST_USE_DPDNO ?? []}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_KEEP_DEPT"
              rules={{
                required: { value: true, message: "【保管部門】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      保管部門
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => {
                        quAssetPersonDl();
                      }}
                      data={opData?.DL_LAST_KEEP_DPD ?? []}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              // 保管人ID
              // TODO: 下拉是`KEY`+`DESC`，但是打回去api是要分開來`ID`跟`NA`
              name="editRow.LAST_KEEP_ID"
              rules={{
                required: { value: true, message: "【保管人員】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      保管人員
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_ASSET_PERSONDL ?? []}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              // 存放地點NO
              // TODO: 下拉是`KEY`+`DESC`，但是打回去api是要分開來`ID`跟`NA`
              name="editRow.LAST_LOCATION"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">存放地點</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LAST_LOCATION ?? []}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_PLACE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-4">
                  <div className="col-span-4 lg:col-span-3 control-title">
                    <label className="control-label">存放位置</label>
                  </div>
                  <div className="col-span-8 lg:col-span-9">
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
              control={masterHookForm.control}
              name="editRow.LAST_A_ACNTNO"
              rules={{
                required: { value: true, message: "【資產科目】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      資產科目
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LAST_A_ACNTNO ?? []}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_C_ACNTNO"
              rules={{
                required: { value: true, message: "【費用科目】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      費用科目
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LAST_C_ACNTNO ?? []}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_USE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">用途別</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LAST_USE ?? []}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_INDATE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">原入帳日</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_GET_DATE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">取得日期</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_GET_REA"
              rules={{
                required: { value: true, message: "【取得原因】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      取得原因
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LAST_TRN_REA ?? []}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_GET_QTY"
              rules={{
                required: { value: true, message: "【取得數量】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      取得數量
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={9}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <div className="grid grid-cols-12 lg:col-span-2">
              <Controller
                control={masterHookForm.control}
                name="editRow.LAST_USE_SDATE"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-4 lg:col-span-6 control-title">
                      <label className="control-label">使用起訖</label>
                    </div>
                    <div className="col-span-4 lg:col-span-3">
                      <DatePicker
                        value={value ?? ""}
                        setValue={onChange}
                        onChange={() => {
                          if (!masterHookForm.watch("editRow.LAST_USE_SDATE")) {
                            masterHookForm.setValue(
                              "editRow.LAST_USE_DDATE",
                              ""
                            );
                          }
                        }}
                        max={masterHookForm.getValues("editRow.LAST_USE_DDATE")}
                        disabled={status == KsiEnum.status.edit}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="editRow.LAST_USE_DDATE"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-4 lg:col-span-3">
                      <DatePicker
                        value={value ?? ""}
                        setValue={onChange}
                        disabled={
                          !masterHookForm.getValues("editRow.LAST_USE_SDATE") ||
                          status == KsiEnum.status.edit
                        }
                        min={masterHookForm.getValues("editRow.LAST_USE_SDATE")}
                      />
                    </div>
                  </>
                )}
              />
            </div>
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_UNIT"
              rules={{
                required: { value: true, message: "【單位】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      單位
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={4}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_GET_AMT"
              rules={{
                required: { value: true, message: "【取得價值】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      取得價值
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_CH_QTY"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">調整數量</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={9}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_CH_AMT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">調整金額</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_IMPV_AMT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">改良擴充</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_USEFUL_MONS"
              rules={{
                required: { value: true, message: "【耐用月數】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      耐用月數
                    </label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={4}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_DEP_MONS"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">已折月數</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={4}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_TOT_DEP_MONS"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-5 lg:col-span-6 control-title">
                    <label className="control-label">累計已折月數</label>
                  </div>
                  <div className="col-span-7 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={4}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_THIS_DEP_AMT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">本期折舊</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_YEAR_DEP_AMT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">年累計折舊</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_TOT_DEP_AMT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">累計折舊</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_THIS_RE_AMT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">本期重估增值</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_LAST_RE_AMT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">上次重估增值</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_TOT_RE_AMT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">累計重估增值</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_REMAIN_VALUE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">殘值</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_DEP_DATE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">最近折舊日</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_C_DEP_CNT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">續提次數</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={4}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_C_USEFUL_MONS"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">續提耐用月數</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={4}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_AST_STATUS"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">使用狀態</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LAST_AST_STATUS ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_CHGVAL_LDATE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">最後價值變動日</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LAST_THIS_CHGVAL"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 lg:col-span-2">
                  <div className="col-span-4 lg:col-span-6 control-title">
                    <label className="control-label">最後變動價值</label>
                  </div>
                  <div className="col-span-8 lg:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      maxLength={13}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </div>
              )}
            />
          </div>
        </MLayout.panelMaster>

        {/* 查詢的Search Panel panelSearch */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.LAST_CMP"
              rules={{
                required: { value: true, message: "【單位別】不可空白!" },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="grid grid-cols-12 mb-1">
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
                  </div>
                </>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.LAST_YYYYMM"
              rules={getDateValidation("年月", "yearmonth", true)}
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label required-label">年月</label>
                  </div>
                  <div className="col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      dateType={"yearmonth"}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.LAST_NA"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12">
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
        </MLayout.panelSearch>
      </MLayout>
    </>
  );
};

export default Index;
