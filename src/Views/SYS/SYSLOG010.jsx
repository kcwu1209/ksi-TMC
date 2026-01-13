/**
 * 程式名稱：9.2.7.交易記錄管理及查詢
 * 系統代號：SYSLOG010
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import DropDown from "../../Component/DropDown";
import { DatePicker } from "../../Component/Calendar";
import { isEmpty } from "../../Common/Function";

//「種類」下拉內容
const items1 = [];
items1.push({
  DESC: "全部",
  KEY: "",
  icon: null,
});
items1.push({
  DESC: "新增",
  KEY: "新增",
  icon: null,
});
items1.push({
  DESC: "修改",
  KEY: "修改",
  icon: null,
});
items1.push({
  DESC: "刪除",
  KEY: "刪除",
  icon: null,
});
items1.push({
  DESC: "查詢",
  KEY: "查詢",
  icon: null,
});
items1.push({
  DESC: "執行",
  KEY: "執行",
  icon: null,
});
items1.push({
  DESC: "預覽",
  KEY: "預覽",
  icon: null,
});
items1.push({
  DESC: "匯出",
  KEY: "匯出",
  icon: null,
});
items1.push({
  DESC: "匯入",
  KEY: "匯入",
  icon: null,
});
items1.push({
  DESC: "登入",
  KEY: "登入",
  icon: null,
});

const Index = () => {
  const progNo = "SYSLOG010";

  const columnDefs = [
    {
      field: "ALOG_IDNO",
      width: "110px",
      header: "使用者編號",
    },
    {
      field: "ALOG_NAME",
      width: "130px",
      header: "使用者名稱",
    },
    {
      field: "ALOG_DATE",
      width: "100px",
      header: "處理日期",
    },
    {
      field: "ALOG_TIME",
      width: "100px",
      header: "處理時間",
    },
    {
      field: "ALOG_PROG",
      width: "100px",
      header: "程式編號",
    },
    {
      field: "PROG_NA",
      width: "200px",
      header: "程式名稱",
    },
    {
      field: "ALOG_IP",
      width: "150px",
      header: "IP",
    },
    {
      field: "ALOG_KIND",
      width: "100px",
      header: "處理類別",
    },
    {
      field: "ALOG_SQL",
      width: "300px",
      header: "處理說明",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8, 11];
  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  const editRow = masterHookForm.watch("editRow");
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});

  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {
      masterHookForm.setValue("searchData.USE_FUNCTION", ""); //預設值
    },
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: (a_arg) => {
      // alert(
      //   masterHookForm.getValues("searchData.DATE_S") +
      //     "-" +
      //     masterHookForm.getValues("searchData.DATE_E")
      // );
      var Errmsg = "";
      if (
        !isEmpty(masterHookForm.getValues("searchData.DATE_S")) &&
        !isEmpty(masterHookForm.getValues("searchData.DATE_E"))
      ) {
        if (
          parseInt(masterHookForm.getValues("searchData.DATE_E")) <
          parseInt(masterHookForm.getValues("searchData.DATE_S"))
        ) {
          Errmsg += "日期(迄)不可小於日期(起)";
        }
      }
      if (Errmsg != "") {
        a_arg.message = Errmsg;
        a_arg.cancel = true;
      }
    },
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {},

    searched_error: () => {},
  };

  return (
    <>
      <Q_Layout
        title={`9.2.7.交易記錄管理及查詢(SYSLOG010)`}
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
              name="searchData.PASS_NO"
              rules={{
                required: { value: false, message: "【!】不可空白!" },
                maxLength: { value: 15, message: "超過15字" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className={`control-label `}>使用者編號</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      placeholder=""
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.USE_FUNCTION"
              rules={{
                required: { value: false, message: "【!】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label">處理類別</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown value={value} setValue={onChange} data={items1} />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.ALOG_PROG"
              rules={{
                required: { value: false, message: "【!】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label ">程式編號</label>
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
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.DATE_S"
              rules={{
                required: { value: false, message: "【!】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label ">處理日期起迄</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      max={editRow?.DATE_S}
                      placeholder={"起始時間"}
                      locale={"tw"}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.DATE_E"
              rules={{
                required: { value: false, message: "【!】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label ">~</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      min={editRow?.DATE_E}
                      placeholder={"結束時間"}
                      locale={"tw"}
                    />
                  </div>
                </>
              )}
            />
          </div>
        </Q_Layout.panelMaster>
      </Q_Layout>
    </>
  );
};

export default Index;
