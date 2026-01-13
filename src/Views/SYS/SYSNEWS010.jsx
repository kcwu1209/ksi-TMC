/**
 * 程式名稱：90.1.05.系統公佈欄維護
 * 系統代號：SYSNEWS010
 * 作    者：Jin
 * 日    期：2024/10/4
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */

import { useState } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import { DatePicker } from "../../Component/Calendar";
import RadioGroup from "../../Component/Radio";

const Index = () => {
  const progNo = "SYSNEWS010";
  const columnDefs = [
    {
      field: "NEWS_NO",
      width: "50px",
      header: "編號",
      frozenable: true,
    },
    {
      field: "NEWS_TITLE",
      width: "300px",
      header: "標題",
      frozenable: true,
    },
    {
      field: "NEWS_CONTENT",
      width: "100px",
      header: "內容",
      frozenable: false,
    },
    {
      field: "NEWS_BDATE",
      width: "100px",
      header: "開始日期",
      frozenable: false,
    },
    {
      field: "NEWS_EDATE",
      width: "100px",
      header: "結束日期",
      frozenable: false,
    },
    {
      field: "NEWS_WEIGHT",
      width: "60px",
      header: "權重",
      frozenable: false,
    },
    {
      field: "NEWS_ISOVER",
      width: "50px",
      header: "下架",
      frozenable: false,
    },
    {
      field: "MOD_USER",
      width: "100px",
      header: "異動者代碼",
      frozenable: false,
    },
    {
      field: "MOD_DTE",
      width: "100px",
      header: "異動日期",
      frozenable: false,
    },
    {
      field: "CRT_USER",
      width: "100px",
      header: "建檔者代碼",
      frozenable: false,
    },
    {
      field: "CRT_DTE",
      width: "100px",
      header: "建檔日期",
      frozenable: false,
    },
  ];
  const radioItems = [
    { DESC: "否", KEY: "0" },
    { DESC: "下架", KEY: "1" },
  ];

  const btnTypes = [0, 1, 2, 3, 4, 5, 8, 9, 11];
  const masterHookForm = useForm();
  const searchHookForm = useForm();
  const [opData, setOpData] = useState([]);
  const [status, setStatus] = useState(KsiEnum.status.browse);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});
  const editRow = masterHookForm.getValues("editRow");
  const searchData = searchHookForm.getValues("searchData");

  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {},

    inserted: () => {
      masterHookForm.setValue("editRow.NEWS_TITLE", "");
      masterHookForm.setValue("editRow.NEWS_CONTENT", "");
      masterHookForm.setValue("editRow.NEWS_DATE", "");
      masterHookForm.setValue("editRow.NEWS_BDATE", "");
      masterHookForm.setValue("editRow.NEWS_EDATE", "");
      masterHookForm.setValue("editRow.NEWS_WEIGHT", 100);
      masterHookForm.setValue("editRow.NEWS_ISOVER", "0");
    },
  };

  return (
    <>
      <MLayout
        title={`90.1.05.系統公佈欄維護(SYSNEWS010)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        events={events}
        setOpData={setOpData}
        setStatus={setStatus}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        {/* <MLayout.panelGridMaster></MLayout.panelGridMaster> */}
        <MLayout.panelMaster>
          <div className="grid grid-cols-12 gap-4 mb-1">
            {/* 編號 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.NEWS_NO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">編號</label>
                  </div>
                  <div className="col-span-4">
                    <Input value={value ?? ""} setValue={onChange} disabled />
                  </div>
                </>
              )}
            />

            {/* 公告日期 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.NEWS_DATE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 control-title">
                    <label className="control-label">公告日期</label>
                  </div>
                  <div className="col-span-4">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      placeholder="請選擇日期"
                      readOnly
                    />
                  </div>
                </>
              )}
            />
          </div>

          <div className="grid grid-cols-12 gap-4 mb-1 items-center">
            {/* 手動下架 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.NEWS_ISOVER"
              rules={{
                required: { value: true, message: "【手動下架】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      手動下架
                    </label>
                  </div>
                  <div className="col-span-4">
                    <RadioGroup
                      items={radioItems}
                      selectedValue={value}
                      onSelectedValue={onChange}
                    />
                  </div>
                </>
              )}
            />
          </div>

          <div className="grid grid-cols-12 gap-4 mb-1">
            {/* 標題 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.NEWS_TITLE"
              rules={{
                required: { value: true, message: "【標題】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">標題</label>
                  </div>
                  <div className="col-span-4">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      maxLength={40}
                    />
                  </div>
                </>
              )}
            />

            {/* 權重 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.NEWS_WEIGHT"
              rules={{
                required: { value: true, message: "【權重】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      權重(0 ~ 255)
                    </label>
                  </div>
                  <div className="col-span-4">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      min={0}
                      max={255}
                      placeholder={"0 ~ 255 (預設值:100)"}
                    />
                  </div>
                </>
              )}
            />
          </div>

          <div className="grid grid-cols-12 gap-4 mb-1">
            {/* 內容 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.NEWS_CONTENT"
              rules={{
                required: { value: true, message: "【內容】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">內容</label>
                  </div>
                  <div className="col-span-8">
                    <textarea
                      className="form-control"
                      value={value ?? ""}
                      onChange={onChange}
                      rows={10}
                      style={{
                        width: "100%",
                        // borderRadius: "5px",
                        border: "1px solid #999",
                        resize: "both",
                        padding: "10px",
                      }}
                    ></textarea>
                  </div>
                </>
              )}
            />
          </div>

          <div className="grid grid-cols-12 gap-4 mb-1">
            {/* 開始時間 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.NEWS_BDATE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 control-title">
                    <label className="control-label">開始時間</label>
                  </div>
                  <div className="col-span-4">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      placeholder={"請選擇時間"}
                      readOnly
                    />
                  </div>
                </>
              )}
            />

            {/* 結束時間 */}
            <Controller
              control={masterHookForm.control}
              name="editRow.NEWS_EDATE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 control-title">
                    <label className="control-label">結束時間</label>
                  </div>
                  <div className="col-span-4">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      placeholder={"請選擇時間"}
                      readOnly
                    />
                  </div>
                </>
              )}
            />
          </div>
        </MLayout.panelMaster>

        {/* <MLayout.panelSearch>
          <Controller
            control={masterHookForm.control}
            name="searchData.NEWS_NO"
            render={({ field: { onChange, value } }) => (
              <>
                <div className="form-group">
                  <label>編號</label>
                  <Input value={value} setValue={onChange} />
                </div>
              </>
            )}
          />
          <Controller
            control={masterHookForm.control}
            name="searchData.NEWS_TITLE"
            render={({ field: { onChange, value } }) => (
              <>
                <div className="form-group">
                  <label>標題</label>
                  <Input value={value} setValue={onChange} />
                </div>
              </>
            )}
          />
        </MLayout.panelSearch> */}
      </MLayout>
    </>
  );
};
export default Index;
