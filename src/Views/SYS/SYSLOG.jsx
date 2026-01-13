/**
 * 程式名稱：90.2.1.登入記錄查詢
 * 系統代號：SYSLOG
 * 作    者：Jin
 * 日    期：2024/10/4
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import { useForm, Controller } from "react-hook-form";
import { DatePicker } from "../../Component/Calendar";
import RadioGroup from "../../Component/Radio";
import { isEmpty } from "../../Common/Function";

const LogQuery = () => {
  const progNo = "SYSLOG";
  const columnDefs = [
    {
      field: "DATE",
      width: "180px",
      header: "時間",
    },
    {
      field: "MESSAGE",
      width: "150px",
      header: "訊息",
    },
    {
      field: "USERID",
      width: "100px",
      header: "使用者",
    },
  ];

  // 使用 react-hook-form 處理表單數據
  const btnTypes = [11];
  const masterHookForm = useForm();
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});

  // 預設查詢類型
  const [messageType, setMessageType] = useState("0");

  const radioItems = [
    { DESC: "全部", KEY: "0" },
    { DESC: "登入", KEY: "1" },
    { DESC: "登出", KEY: "2" },
  ];

  const events = {
    // 初始事件
    inited: () => {
      masterHookForm.setValue("searchData.TYPE", "0"); // 預設類型
    },
    // 查詢事件
    searching: (a_arg) => {
      const startDate = masterHookForm.getValues("searchData.S_DATE");
      const endDate = masterHookForm.getValues("searchData.E_DATE");

      let Errmsg = "";
      if (!isEmpty(startDate) && !isEmpty(endDate)) {
        if (parseInt(endDate) < parseInt(startDate)) {
          Errmsg += "日期(迄)不可小於日期(起)";
        }
      }
      if (Errmsg !== "") {
        a_arg.message = Errmsg;
        a_arg.cancel = true;
      }
    },
  };
  console.log(rowData);
  return (
    <Q_Layout
      title={`90.2.1 登入紀錄查詢(SYSLOG)`}
      progNo={progNo}
      btnTypes={btnTypes}
      columnDefs={columnDefs}
      masterHookForm={masterHookForm}
      events={events}
      setOpData={setOpData}
      setRowData={setRowData}
      setSelection={setSelection}
    >
      <Q_Layout.panelMaster>
        <div className="grid grid-cols-12 mb-1">
          <Controller
            control={masterHookForm.control}
            name="searchData.S_DATE"
            render={({ field: { onChange, value } }) => (
              <>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <label className="control-label">日期(起)</label>
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                  <DatePicker
                    value={value ?? ""}
                    setValue={onChange}
                    placeholder={"選擇日期"}
                    locale={"tw"}
                  />
                </div>
              </>
            )}
          />

          <Controller
            control={masterHookForm.control}
            name="searchData.E_DATE"
            render={({ field: { onChange, value } }) => (
              <>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <label className="control-label">日期(迄)</label>
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                  <DatePicker
                    value={value ?? ""}
                    setValue={onChange}
                    placeholder={"選擇日期"}
                    locale={"tw"}
                  />
                </div>
              </>
            )}
          />
        </div>

        <div className="grid grid-cols-12 mb-1 items-center">
          <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
            <label className="control-label">訊息</label>
          </div>
          <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-10 xl:col-span-10">
            <Controller
              control={masterHookForm.control}
              name="searchData.TYPE"
              render={({ field: { onChange, value } }) => (
                <RadioGroup
                  items={radioItems}
                  selectedValue={value}
                  onSelectedValue={onChange}
                />
              )}
            />
          </div>
        </div>
      </Q_Layout.panelMaster>
    </Q_Layout>
  );
};

export default LogQuery;
