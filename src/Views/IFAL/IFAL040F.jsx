/**
 * 程式名稱：17.1.4 固定資產投保作業
 * 系統代號：IFAL040F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useRef, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
// Layout
import MLayout from "../../Layout/M_Layout";
// Ｃommon
import swal from "../../Common/SweetAlert";
import { KsiEnum } from "../../Common/Config";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { IsRequired, isEmpty } from "../../Common/Function";
// Component
import Input from "../../Component/Input";
import DropDown from "../../Component/DropDown";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { DatePicker } from "../../Component/Calendar";

const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAL040F";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "LISE_SDATE",
      width: "150px",
      header: "投/續保日",
    },
    {
      field: "LISE_NO",
      width: "200px",
      header: "資產編號",
    },
    {
      field: "LISE_NA",
      width: "300px",
      header: "資產名稱",
    },
    {
      field: "LISE_AMT",
      width: "100px",
      header: "資產總值",
      type: "money",
    },
    {
      field: "LISE_INSCOM",
      width: "150px",
      header: "承保公司",
    },
    {
      field: "LISE_EDATE",
      width: "120px",
      header: "到期日",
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

  //這裡是抓搜尋值
  const [LISE_CMP, setLISE_CMP] = useState("");
  const [LISE_CMP_NM, setLISE_CMP_NM] = useState("");
  const [LISE_SDATE, setLISE_SDATE] = useState("");
  const [LISE_EDATE, setLISE_EDATE] = useState("");
  const [LISE_SNO, setLISE_SNO] = useState("");
  const [LISE_ENO, setLISE_ENO] = useState("");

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
  const formattedDate = new Date()
    .toLocaleString("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replace(/\//g, "-")
    .replace(",", "");
  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      // setLISE_CMP(a_arg.searchData.LISE_CMP);
      // //更新顯示單位
      // setLISE_CMP_NM(
      //   a_arg.opData?.QL_LISE_FUND?.filter(
      //     (item) => item.KEY === a_arg.searchData?.LISE_CMP
      //   )[0].DESC
      // );
    },

    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      // GET_DL_LISE_NO1(searchData.LISE_CMP);

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
      //查詢條件顯示
      setLISE_CMP(searchData?.LISE_CMP);
      setLISE_SDATE(searchData?.LISE_SDATE_S);
      setLISE_EDATE(searchData?.LISE_SDATE_E);
      setLISE_CMP_NM(
        opData.DL_LISE_FUND?.filter(
          (item) => item.KEY === searchData.LISE_CMP
        )[0].DESC
      );
    },
    searching: (a_arg) => {
      var Errmsg = "";
      if (isEmpty(searchHookForm.getValues("searchData.LISE_CMP"))) {
        Errmsg += "單位別不可空白!</br>";
      }
      if (
        !isEmpty(searchHookForm.getValues("searchData.LISE_SDATE_S")) &&
        !isEmpty(searchHookForm.getValues("searchData.LISE_SDATE_E"))
      ) {
        if (
          parseInt(searchHookForm.getValues("searchData.LISE_SDATE_E")) <
          parseInt(searchHookForm.getValues("searchData.LISE_SDATE_S"))
        ) {
          Errmsg += "投續保日期(迄)不可小於日期(起)!</br>";
        }
      } else {
        Errmsg += "投續保日期不可空白!</br>";
      }
      if (Errmsg != "") {
        a_arg.message = Errmsg;
        a_arg.cancel = true;
      }
    },
    searched_error: () => {},
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {
      masterHookForm.setValue("editRow.LISE_SDATE", formattedDate);
      masterHookForm.setValue("editRow.LISE_CMP", searchData.LISE_CMP);
      masterHookForm.setValue("editRow.LISE_NA", "");
      masterHookForm.setValue("editRow.LISE_SPEC", "");
      masterHookForm.setValue("editRow.LISE_INSCOM", "");
      masterHookForm.setValue("editRow.LISE_AMT", 0);
      masterHookForm.setValue("editRow.LISE_DURMO", 12);
      masterHookForm.setValue("editRow.LISE_NUM", "");
      masterHookForm.setValue("editRow.LISE_CLASS", "");
      masterHookForm.setValue("editRow.LISE_SEQ", "1");
      masterHookForm.trigger();
      GET_DL_LISE_NO(searchData.LISE_CMP, searchData.LISE_SDATE);
    },
    posting: (a_arg) => {
      let msg = "";
      if (msg != "") {
        a_arg.cancel = true;
        a_arg.message = msg;
        return;
      }
    },
    posted_error: (a_arg) => {
      //如果錯誤訊息包含主鍵值不可重覆,則修正訊息
      if (a_arg.msg.indexOf("主鍵值不可重覆") != -1) {
        a_arg.msg = a_arg.msg.replace(
          "主鍵值不可重覆",
          "資料重複，請檢查後再存檔"
        );
      }
      if (a_arg.msg.indexOf("字串或二進位資料會被截斷") != -1) {
        a_arg.msg = "資料格式錯誤，請檢查！";
      }
    },
    detailInsertedEvent: () => {},
    detailInsertingEvent: () => {},
    deleted: () => {},
    deleting: () => {},
    editing: () => {},
    edited: (a_arg) => {
      GET_DL_LISE_NO(a_arg.oldRow.LISE_CMP, a_arg.oldRow.LISE_SDATE);
    },
  };

  //選擇資產編號，帶入名稱跟規格
  const SET_LISE_NA = () => {
    const selectedItem = opData.DL_LISE_NO.find(
      (item) => item.KEY === masterHookForm.getValues("editRow.LISE_NO")
    );
    if (selectedItem) {
      masterHookForm.setValue("editRow.LISE_NA", selectedItem.LAST_NA);
      masterHookForm.setValue("editRow.LISE_SPEC", selectedItem.LAST_SPEC);
    } else {
      masterHookForm.setValue("editRow.LISE_NA", "");
      masterHookForm.setValue("editRow.LISE_SPEC", "");
    }
  };

  //取得資產類別 單位→資產類別下拉(編輯)
  const GET_DL_LISE_KIND = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DL_LISE_KIND";
    l_delta.oldRow["FUND"] = editRow.LISE_CMP;
    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_LISE_KIND: result.DL_LISE_KIND,
        };

        return newData;
      });
      //判斷下拉是否有資料
      if (opData.DL_LISE_KIND != "" && opData.DL_LISE_KIND != null) {
        masterHookForm.setValue(
          "editRow.LISE_KIND",
          opData.DL_LISE_KIND[0].KEY
        );
      }
    });
  };

  const GET_DL_LISE_NO = function (cmp, date) {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DL_LISE_NO";
    l_delta.oldRow["FUND"] = editRow.LISE_CMP || cmp;
    l_delta.oldRow["LAST_YYYYMM"] =
      editRow?.LISE_SDATE?.replace(/-/g, "").slice(0, 6) ||
      (date
        ? (() => {
            // 如果 date 為五碼 (如 "11401")，則轉換 ROC 年度為西元年度
            if (date.length === 5) {
              const rocYear = date.slice(0, 3); // e.g., "114"
              const month = date.slice(3); // e.g., "01"
              const adYear = parseInt(rocYear) + 1911; // 114 + 1911 = 2025
              return adYear.toString() + month; // 回傳 "202501"
            }
            // 如果 date 為六碼 (如 "202501")，直接回傳
            else if (date.length === 6) {
              return date;
            }
            // 如果 date 包含斜線，例如 "114/01" 或 "2025/01"
            else if (date.includes("/")) {
              let [year, month] = date.split("/");
              // 若年份為三碼，代表為 ROC 年度，需加上 1911
              if (year.length === 3) {
                return (parseInt(year) + 1911).toString() + month;
              } else {
                return year + month;
              }
            } else {
              return "";
            }
          })()
        : "");
    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_LISE_NO: result.DL_LISE_NO,
        };
        const selectedItem = newData.DL_LISE_NO.find(
          (item) => item.KEY === masterHookForm.getValues("editRow.LISE_NO")
        );
        if (selectedItem) {
          masterHookForm.setValue("editRow.LISE_NA", selectedItem.LAST_NA);
          masterHookForm.setValue("editRow.LISE_SPEC", selectedItem.LAST_SPEC); // 刷新下拉後塞值給名稱與規格
        } else {
          masterHookForm.setValue("editRow.LISE_NA", "");
          masterHookForm.setValue("editRow.LISE_SPEC", "");
        }
        return newData;
      });
    });
  };

  return (
    <>
      <MLayout
        title={`固定資產投保作業(IFAL040F)`}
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
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">單位別</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
              <Input
                value={LISE_CMP_NM ?? ""}
                setValue={setLISE_CMP_NM}
                type="text"
                placeholder="單位別"
                disabled={true}
              />
            </div>
            {/** =======================投續保日期======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title whitespace-nowrap">
              <label className="control-label">投續保日期</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <DatePicker
                value={LISE_SDATE ?? ""}
                setValue={setLISE_SDATE}
                disabled={true}
              />
            </div>
            <div
              className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1 control-title"
              style={{ textAlign: "center" }}
            >
              <label className="control-label">~</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <DatePicker
                value={LISE_EDATE ?? ""}
                setValue={setLISE_EDATE}
                disabled={true}
              />
            </div>
            {/** =======================資產編號======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">資產編號</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={LISE_SNO ?? ""}
                setValue={setLISE_SNO}
                type="text"
                placeholder=""
                disabled={true}
              />
            </div>
            <div
              className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1 control-title"
              style={{ textAlign: "center" }}
            >
              <label className="control-label">~</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={LISE_ENO ?? ""}
                setValue={setLISE_ENO}
                type="text"
                placeholder=""
                disabled={true}
              />
            </div>
          </div>
        </MLayout.panelGridMaster>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LISE_CMP"
              rules={{
                required: { value: true, message: "【單位別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      單位別
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => {
                        GET_DL_LISE_KIND(), GET_DL_LISE_NO();
                      }}
                      data={opData.DL_LISE_FUND}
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
              name="editRow.LISE_SDATE"
              rules={{
                required: { value: true, message: "【投/續保日】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      投/續保日
                    </label>
                  </div>
                  <div className="col-span-2">
                    <DatePicker
                      value={value ?? ""}
                      setValue={onChange}
                      disabled={status == KsiEnum.status.edit}
                      onChange={() => GET_DL_LISE_NO()}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LISE_NO"
              rules={{
                required: { value: true, message: "【資產編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      資產編號
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => SET_LISE_NA()}
                      data={opData.DL_LISE_NO}
                      // disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            {/* <Controller
              control={masterHookForm.control}
              name="editRow.LISE_SEQ"
              rules={{
                required: { value: true, message: "【序號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">序號</label>
                  </div>
                  <div className="col-span-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_DETAIL()}
                      data={opData.DL_LISE_SEQ}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            /> */}
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LISE_NA"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">資產名稱</label>
                  </div>
                  <div className="col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
            {/* <Controller
              control={masterHookForm.control}
              name="editRow.LISE_KIND"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label">資產類別</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_LISE_KIND}
                      disabled={true}
                    />
                  </div>
                </>
              )}
            /> */}
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LISE_SPEC"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">型號規格</label>
                  </div>
                  <div className="col-span-5">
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
              name="editRow.LISE_INSCOM"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">承保公司</label>
                  </div>
                  <div className="col-span-3">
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
              name="editRow.LISE_AMT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">資產總值</label>
                  </div>
                  <div className="col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      isThousandedNumber={true}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LISE_DURMO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">耐用月數</label>
                  </div>
                  <div className="col-span-1">
                    <Input
                      value={value ?? 0}
                      setValue={onChange}
                      type="number"
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LISE_EDATE"
              rules={{
                required: { value: true, message: "【到期日】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      到期日
                    </label>
                  </div>
                  <div className="col-span-2">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LISE_NUM"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保單號碼</label>
                  </div>
                  <div className="col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      clearable
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.LISE_CLASS"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保險別</label>
                  </div>
                  <div className="col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      clearable
                    />
                  </div>
                </>
              )}
            />
          </div>
        </MLayout.panelMaster>

        {/* 查詢的Search Panel panelSearch */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.LISE_CMP"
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
                      value={value}
                      setValue={onChange}
                      clearable={true}
                      data={opData?.QL_LISE_FUND ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <div className="grid grid-cols-12 mb-1">
              <div className="col-span-4 control-title">
                <label className="control-label required-label">
                  投續保日期
                </label>
              </div>
              <div className="col-span-6 grid grid-cols-12">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.LISE_SDATE_S"
                  rules={{
                    required: {
                      value: true,
                      message: "【投續保日期(起)】不可空白!",
                    },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LISE_SDATE_E") &&
                          value >
                            searchHookForm.getValues("searchData.LISE_SDATE_E")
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
                  name="searchData.LISE_SDATE_E"
                  rules={{
                    required: {
                      value: true,
                      message: "【投續保日期(迄)】不可空白!",
                    },
                    validate: {
                      dateCheck: (value) => {
                        if (
                          searchHookForm.getValues("searchData.LISE_SDATE_S") &&
                          value <
                            searchHookForm.getValues("searchData.LISE_SDATE_S")
                        ) {
                          return "取得日期迄不可小於起";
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
            <div className="grid grid-cols-12 mb-1">
              <div className="col-span-4 control-title">
                <label className="control-label">資產編號</label>
              </div>
              <div className="col-span-6 grid grid-cols-12">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.LISE_NO_S"
                  render={({ field: { onChange, value } }) => {
                    return (
                      <>
                        <div className="col-span-5">
                          <Input
                            value={value ?? ""}
                            setValue={onChange}
                            type="text"
                            clearable
                          />
                        </div>
                      </>
                    );
                  }}
                />
                <Controller
                  control={searchHookForm.control}
                  name="searchData.LISE_NO_E"
                  render={({ field: { onChange, value } }) => {
                    return (
                      <>
                        <div className="col-span-2 flex justify-center control-title">
                          <label className="control-label">~</label>
                        </div>
                        <div className="col-span-5">
                          <Input
                            value={value ?? ""}
                            setValue={onChange}
                            type="text"
                            clearable
                          />
                        </div>
                      </>
                    );
                  }}
                />
              </div>
            </div>
          </div>
        </MLayout.panelSearch>
      </MLayout>
    </>
  );
};

export default Index;
