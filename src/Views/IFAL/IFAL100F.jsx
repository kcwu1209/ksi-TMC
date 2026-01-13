/**
 * 程式名稱：資產類別設定
 * 系統代號：IFAL100F
 * 作    者：張俊寓
 * 日    期：2024/12/05
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
// Layout
import MLayout from "../../Layout/M_Layout";
// Common
import { KsiEnum } from "../../Common/Config";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { getDateValidation } from "../../Common/Function";
// Component
import Input from "../../Component/Input";
import DropDown from "../../Component/DropDown";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { isEmpty } from "../../Common/Function";
const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAL100F";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "LKIND_KIND_NO",
      width: "15%",
      header: "資產類別編號",
    },
    {
      field: "LKIND_LEVEL",
      width: "15%",
      header: "資產類別階層",
    },
    {
      field: "LKIND_KIND_NA",
      width: "25%",
      header: "資產類別名稱",
    },
    {
      field: "LKIND_A_ACNTNO",
      width: "20%",
      header: "資產科目",
    },
    {
      field: "LKIND_C_ACNTNO",
      width: "20%",
      header: "費用科目",
    },
    {
      field: "LKIND_UNIT",
      width: "10%",
      header: "單位",
    },
    {
      field: "LKIND_MATERIAL",
      width: "10%",
      header: "主要材質",
    },
    {
      field: "LKIND_LIFE",
      width: "10%",
      header: "最低使用年限",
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

  //(必要) hookform
  const masterHookForm = useForm();
  //(必要) hookform
  const searchHookForm = useForm();
  const [selection, setSelection] = useState({});
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");

  //搜尋值
  const [cmpKey, setCmpKey] = useState(""); //單位別KEY

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //初始渲染顯示單位別
      // setCmpKey(a_arg.searchData.LKIND_CMP);
    },
    scrolled: () => {},
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: () => {
      setCmpKey(searchData.LKIND_CMP);
    },
    searching: () => {},
    searched_error: () => {},
    /**
     * 新增時事件 inserting
     */
    Inserting: () => {},

    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {
      masterHookForm.setValue("editRow.LKIND_CMP", searchData.LKIND_CMP);
      quActYear();
    },
    posting: () => {},
    editing: () => {},
    edited: (arg) => {
      quLkindNoP(arg);
    },
    posted_error: () => {},
  };

  /**
   * 新增/編輯狀態時，呼叫quOther取得上層資產類別
   */
  const quLkindNoP = (arg) => {
    const l_delta = newDeltaQuOther();
    l_delta.name = "DL_LKIND_KIND_NO_P";

    // 如果提供了 arg，就使用 arg.oldRow，否則使用全域變數 editRow
    const { LKIND_YEAR, LKIND_CMP, LKIND_LEVEL } = arg?.oldRow || editRow;

    Object.assign(l_delta.oldRow, {
      YEAR: LKIND_YEAR,
      FUND_NO: LKIND_CMP,
      PARENT_LEVEL: LKIND_LEVEL,
    });

    doQuOther(progNo, l_delta)
      .then((result) =>
        setOpData((prevData) => ({
          ...prevData,
          DL_LKIND_KIND_NO_P: result.DL_LKIND_KIND_NO_P,
        }))
      )
      .catch((error) => {
        console.error("Error in quLkindNoP:", error);
      });
  };
  /**
   * 判斷資產類別階層是否為指定階層
   * @param {string} type - "first" 或 "final"
   */
  const isLevel = (type) => {
    const currentLevel = masterHookForm.watch("editRow.LKIND_LEVEL");
    const dlLevel = opData.DL_LKIND_LEVEL;
    if (!dlLevel || !Array.isArray(dlLevel) || dlLevel.length === 0) {
      return false;
    }
    const level =
      type === "final" ? dlLevel[dlLevel.length - 1].KEY : dlLevel[0].KEY;
    return currentLevel === level;
  };
  const isFinalLevel = () => isLevel("final");
  const isFirstLevel = () => isLevel("first");

  /**
   * 處理資產類別階層變更時的邏輯
   */
  const handleLevelChange = () => {
    const fields = ["editRow.LKIND_KIND_P", "editRow.LKIND_KIND_NO"];
    fields.forEach((field) => masterHookForm.resetField(field));

    if (!isFinalLevel()) {
      const fields = [
        "editRow.LKIND_A_ACNTNO",
        "editRow.LKIND_C_ACNTNO",
        "editRow.LKIND_USE",
        "editRow.LKIND_UNIT",
        "editRow.LKIND_MATERIAL",
        "editRow.LKIND_LIFE",
      ];

      fields.forEach((field) => masterHookForm.resetField(field));
    }
  };

  /**
   * 處理上層資產類別變更時的邏輯
   */
  const handleKindPChange = () => {
    const kindPKey = masterHookForm.watch("editRow.LKIND_KIND_P");
    masterHookForm.setValue("editRow.LKIND_KIND_NO", kindPKey);
  };

  /**
   * 特定查詢當前作帳年月
   */
  const quActYear = () => {
    const l_delta = newDeltaQuOther();
    l_delta.name = "GET_ACT_YEAR";

    const { LKIND_CMP } = masterHookForm.getValues("editRow");
    Object.assign(l_delta.oldRow, { FUND_NO: LKIND_CMP });

    doQuOther(progNo, l_delta)
      .then((res) => {
        masterHookForm.setValue("editRow.LKIND_YEAR", res.rtn_Row.ACT_YEAR, {
          shouldValidate: true,
        });
      })
      .catch((error) => {
        console.error("query GET_ACT_YEAR error", error);
        masterHookForm.setValue("editRow.LKIND_YEAR", null);
      });
  };

  return (
    <>
      <MLayout
        title={`資產類別設定(IFAL100F)`}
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
          <div className="grid grid-cols-12 mb-1 pt-2 pb-5">
            <div className="col-span-4 mb-1 lg:col-span-1 lg:mb-0 control-title ">
              <label className="control-label">單位別</label>
            </div>
            <div className="col-span-3 lg:col-span-2">
              <DropDown
                value={cmpKey ?? ""}
                setValue={setCmpKey}
                data={opData?.DL_LKIND_CMP ?? []}
                disabled
              />
            </div>

            {/* <div className="col-span-4 lg:col-span-2 control-title">
              <label className="control-label">用途別</label>
            </div>
            <div className="col-span-8 lg:col-span-3">
              <DropDown
                value={1}
                setValue={() => {}}
                data={opData?.DL_LKIND_USE ?? []}
                disabled
              />
            </div> */}
          </div>
        </MLayout.panelGridMaster>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_YEAR"
              rules={{
                required: { value: true, message: "【年度】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      年度
                    </label>
                  </div>
                  <div className="col-span-2 lg:col-span-2">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_LKIND_YEAR ?? []}
                      disabled
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_CMP"
              rules={{
                required: { value: true, message: "【單位別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      單位別
                    </label>
                  </div>
                  <div className="col-span-4 lg:col-span-4">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      onChange={() => {
                        quActYear();
                      }}
                      data={opData?.DL_LKIND_CMP ?? []}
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
              name="editRow.LKIND_LEVEL"
              rules={{
                required: {
                  value: true,
                  message: "【資產類別階層】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      資產類別階層
                    </label>
                  </div>
                  <div className="col-span-2 lg:col-span-2">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => {
                        quLkindNoP();
                        handleLevelChange();
                      }}
                      data={opData?.DL_LKIND_LEVEL ?? []}
                      disabled={status == KsiEnum.status.edit}
                      clearable
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_KIND_P"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">上層資產類別</label>
                  </div>
                  <div className="col-span-4 lg:col-span-4">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      onChange={() => {
                        handleKindPChange();
                      }}
                      data={opData.DL_LKIND_KIND_NO_P ?? []}
                      disabled={isFirstLevel() || status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_KIND_NO"
              rules={{
                required: {
                  value: true,
                  message: "【資產類別編號】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      資產類別編號
                    </label>
                  </div>
                  <div className="col-span-2 lg:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={12}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_KIND_NA"
              rules={{
                required: {
                  value: true,
                  message: "【資產類別名稱】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      資產類別名稱
                    </label>
                  </div>
                  <div className="col-span-4 lg:col-span-4">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={30}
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
              name="editRow.LKIND_A_ACNTNO"
              rules={{
                required: {
                  value: isFinalLevel(),
                  message: "【資產科目】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="col-span-12 grid grid-cols-12 mb-1">
                  <div className="col-span-3 lg:col-span-3  control-title">
                    <ErrorIcon error={error} />
                    <label
                      className={`control-label ${
                        isFinalLevel() && "required-label"
                      }`}
                    >
                      資產科目
                    </label>
                  </div>
                  <div className="col-span-9 lg:col-span-9">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_LKIND_A_ACNTNO ?? []}
                      disabled={!isFinalLevel()}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_C_ACNTNO"
              rules={{
                required: {
                  value: isFinalLevel(),
                  message: "【費用科目】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="col-span-12 grid grid-cols-12 mb-1">
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label
                      className={`control-label ${
                        isFinalLevel() && "required-label"
                      }`}
                    >
                      費用科目
                    </label>
                  </div>
                  <div className="col-span-9 lg:col-span-9">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_LKIND_C_ACNTNO ?? []}
                      disabled={!isFinalLevel()}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_USE"
              rules={{
                required: {
                  value: isFinalLevel(),
                  message: "【用途別】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="col-span-12 grid grid-cols-12 mb-1">
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label
                      className={`control-label ${
                        isFinalLevel() && "required-label"
                      }`}
                    >
                      用途別
                    </label>
                  </div>
                  <div className="col-span-9 lg:col-span-9">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_LKIND_USE ?? []}
                      disabled={!isFinalLevel()}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_UNIT"
              rules={{
                required: {
                  value: isFinalLevel(),
                  message: "【度量單位】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label
                      className={`control-label ${
                        isFinalLevel() && "required-label"
                      }`}
                    >
                      度量單位
                    </label>
                  </div>
                  <div className="col-span-2 lg:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={30}
                      clearable
                      disabled={!isFinalLevel()}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_MATERIAL"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">主要材質</label>
                  </div>
                  <div className="col-span-4 lg:col-span-4">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={30}
                      clearable
                      disabled={!isFinalLevel()}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_LIFE"
              rules={{
                required: {
                  value: isFinalLevel(),
                  message: "【最低使用年限】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label
                      className={`control-label ${
                        isFinalLevel() && "required-label"
                      }`}
                    >
                      最低使用年限
                    </label>
                  </div>
                  <div className="col-span-2 lg:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={10}
                      clearable
                      disabled={!isFinalLevel()}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LKIND_REMARK"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 lg:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">備註</label>
                  </div>
                  <div className="col-span-9 lg:col-span-9">
                    <textarea
                      value={value ?? ""}
                      onChange={onChange}
                      rows={8}
                      style={{
                        width: "100%",
                        borderRadius: "5px",
                        border: "1px solid #999",
                        resize: "both",
                        padding: "2px 6px",
                      }}
                    ></textarea>
                  </div>
                </>
              )}
            />
          </div>
        </MLayout.panelMaster>

        {/* 查詢的Search Panel panelSearch */}
        <MLayout.panelSearch>
          <div className="w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.LKIND_CMP"
              rules={{
                required: { value: true, message: "【單位別】不可空白!" },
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
                      value={value ?? ""}
                      setValue={onChange}
                      clearable={true}
                      data={opData?.QL_LKIND_CMP ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.LKIND_YEAR"
              rules={getDateValidation("年度", "year", true)}
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label required-label">年度</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      dateType="year"
                    />
                  </div>
                </div>
              )}
            />
            {/* 資產類別編號 */}
            <Controller
              control={searchHookForm.control}
              name="searchData.LKIND_KIND_NO"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">資產類別編號</label>
                  </div>
                  <div className="col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={12}
                      clearable
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.LKIND_KIND_NA"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">資產類別名稱</label>
                  </div>
                  <div className="col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={30}
                      clearable
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.LKIND_LEVEL"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">資產類別階層</label>
                  </div>
                  <div className="col-span-6">
                    <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.DL_LKIND_LEVEL ?? []}
                      clearable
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
