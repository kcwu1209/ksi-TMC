/**
 * 程式名稱：3.3.1.1.銀行存款科目明細維護
 * 系統代號：COFAD033F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import DropDown from "../../Component/DropDown";
import CheckboxGroup, { Checkbox } from "../../Component/Checkbox";
import RadioGroup from "../../Component/Radio";
import { DatePicker } from "../../Component/Calendar";
import { useForm, Controller } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCopy } from "@fortawesome/free-solid-svg-icons/faCopy";
import { faRotate } from "@fortawesome/free-solid-svg-icons/faRotate";
import { isEmpty } from "../../Common/Function";

const Index = () => {
  //說明
  // 1. api路徑設定目前在 "src/Common/Const.js 調整BASEURL"
  // 2. 編輯頁 及 搜尋頁 是使用 react hook form (https://react-hook-form.com/)
  //    用原生原件可以不用Controller 這部分可以自行查詢 react hook form 的使用方法
  // 3. 要操作 編輯 或 查詢欄位 使用 react hook form =>
  //    取資料 => getValues("editRow") 可以取到整個物件, 設定資料 => setValue("searchData") or reset()\可以reset formstate (詳細請參考官方文件)
  // 4. btnTypes 因為之前定義在MVC index Action 所以目前先自己傳入 數字比照後端 NavBtn Enum
  // 5. 有些元件因配合 國興前端的操作 及 後端API 資料屬性 所以程式有做些微調整

  //(必要)  1. axios 會使用 (/api/api${progNo}/init) 程式代碼 傳入Mlayout元件
  const progNo = "COFAD033F";
  //(必要)  2. 定義Grid欄位內容 傳入Mlayout元件
  const columnDefs = [
    {
      field: "BANKNO_NAME",
      width: "250px",
      header: "銀行編號",
    },
    {
      field: "FMRECEIPT_ACCOUNTNO",
      width: "180px",
      header: "帳號",
    },
    {
      field: "FMRECEIPT_ACCOUNTNA",
      width: "300px",
      header: "專戶名稱",
    },
    {
      field: "FMRECEIPT_KIND_NAME",
      width: "150px",
      header: "存款種類",
    },
    {
      field: "FMRECEIPT_BDATE",
      width: "100px",
      header: "起始日期",
    },
    {
      field: "FMRECEIPT_EDATE",
      width: "100px",
      header: "截止日期",
    },
    {
      field: "FMRECEIPT_KIND2_NAME",
      width: "80px",
      header: "利率種類",
    },
    {
      field: "FMRECEIPT_RATE",
      width: "100px",
      header: "利率",
      type: "money",
    },
    {
      field: "FMRECEIPT_AMT",
      width: "150px",
      header: "金額",
      type: "money",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 8, 9, 11];
  //(必要)  4. panelMaster hookform 傳入Mlayout元件
  const masterHookForm = useForm();
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();
  //FMRECEIPT_KIND1選項
  const kind1 = [
    {
      text: "國庫帳戶",
      value: "1",
      disabled: false,
      selected: false,
    },
  ];
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");
  const [FMRECEIPT_YYMM, setFMRECEIPT_YYMM] = useState("");
  const [FMRECEIPT_FUND, setFMRECEIPT_FUND] = useState("");
  const [FMRECEIPT_FUND_NM, setFMRECEIPT_FUND_NM] = useState("");
  const [FLAG, setFLAG] = useState("");
  const [basicItems, setBasicItems] = useState(kind1);
  const [testSelectedItems,setTestSelectedItems] = useState(['2'])


  // (選) 目前opData (object) 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status (KsiEnum.status)  set方法必須傳入MLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData (目前這頁的grid陣列資料 不共享Mlayout裡的rowdata) set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (選) 目前選中的RowData (該筆資料object 不共享Mlayout裡的selection) set方法必須傳入MLayout setSelection props
  const [selection, setSelection] = useState({});
  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      setFMRECEIPT_YYMM(a_arg.searchData.FMRECEIPT_YYMM);
      setFMRECEIPT_FUND(a_arg.searchData.FMRECEIPT_FUND);
      //更新顯示年度基金別
      setFMRECEIPT_FUND_NM(
        a_arg.opData.QL_FMRECEIPT_FUND.filter(
          (item) => item.KEY === a_arg.searchData.FMRECEIPT_FUND
        )[0].DESC
      );
      //按鈕鎖定
      setFLAG(a_arg.masterData.length > 0 ? a_arg.masterData[0]["FLAG"] : "");
    },
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: (a_arg) => {
      if (searchData.FMRECEIPT_YYMM.length != 5) {
        a_arg.cancel = true;
        a_arg.message = "會計年月錯誤";
      } else {
        Promise.resolve(a_arg.defer);
      }
    },
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      if (a_arg.masterData.length === 0) {
        swal.fire({
          title: "輸入範圍內查不到相符合資料，請查明後繼續",
          text: "",
          icon: "",
        });
      }
      //更新顯示年度基金別
      setFMRECEIPT_YYMM(searchData.FMRECEIPT_YYMM);
      setFMRECEIPT_FUND(searchData.FMRECEIPT_FUND);
      setFMRECEIPT_FUND_NM(
        opData.QL_FMRECEIPT_FUND.filter(
          (item) => item.KEY === searchData.FMRECEIPT_FUND
        )[0].DESC
      );
      //按鈕鎖定
      setFLAG(a_arg.masterData.length > 0 ? a_arg.masterData[0]["FLAG"] : "");
    },
    searched_error: () => {
      swal.fire({
        title: "searched_error",
        text: "",
        icon: "warning",
      });
    },
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {
      masterHookForm.setValue(
        "editRow.FMRECEIPT_YYMM",
        searchData.FMRECEIPT_YYMM
      );
      masterHookForm.setValue(
        "editRow.FMRECEIPT_FUND",
        searchData.FMRECEIPT_FUND
      );
      masterHookForm.setValue("editRow.FMRECEIPT_BANKNO", "");
      masterHookForm.setValue("editRow.FMRECEIPT_ACCOUNTNO", "");
      masterHookForm.setValue("editRow.FMRECEIPT_ACCOUNTNA", "");
      masterHookForm.setValue("editRow.FMRECEIPT_KIND", "");
      masterHookForm.setValue("editRow.FMRECEIPT_BDATE", "");
      masterHookForm.setValue("editRow.FMRECEIPT_EDATE", "");
      masterHookForm.setValue("editRow.FMRECEIPT_RATE", 0);
      masterHookForm.setValue("editRow.FMRECEIPT_AMT", 0);
      masterHookForm.setValue("editRow.FMRECEIPT_CAUSE", "");
      masterHookForm.setValue("editRow.FMRECEIPT_KIND1", "1");
      masterHookForm.setValue("editRow.FMRECEIPT_KIND2", "");
      masterHookForm.trigger("editRow");
    },
    posting: (a_arg) => {
      if (KsiEnum.status.insert === a_arg.status) {
        a_arg.async = true;
        editRow.FMRECEIPT_YYMM = a_arg.searchData.FMRECEIPT_YYMM;
        if (editRow.FMRECEIPT_YYMM.length != 5) {
          a_arg.cancel = true;
          a_arg.message = "會計年月錯誤";
        } else {
          Promise.resolve(a_arg.defer);
        }
      }
      if (editRow.FMRECEIPT_EDATE < editRow.FMRECEIPT_BDATE) {
        a_arg.cancel = true;
        a_arg.message = "日期迄不可小於起";
      }
      if (isEmpty(editRow.FMRECEIPT_KIND2)) {
        a_arg.cancel = true;
        a_arg.message = "請選擇利率別";
      }
    },
    posted_error: (a_arg) => {
      if (a_arg.msg.indexOf("主鍵值不可重複") != -1) {
        a_arg.msg = a_arg.msg.replace(
          "主鍵值不可重覆",
          "資料重複，請檢查後再存檔"
        );
      }
      if (a_arg.msg.indexOf("字串或二進位資料會被截斷") != -1) {
        a_arg.msg = "資料格式錯誤，請檢查！";
      }
    },
  };

  //自定義方法 可參考 四種選擇宣告的state可以取到的資料
  //年度→基金別下拉(查詢)
  const GET_QL_FUND = (value) => {
    if (!isEmpty(value) && value.length === 5) {
      let l_delta = newDeltaQuOther();
      l_delta.name = "GET_FUND";
      l_delta.oldRow["FMRECEIPT_YYMM"] = searchData.FMRECEIPT_YYMM.substr(0, 3);
      doQuOther(progNo, l_delta)
        .then((result) => {
          opData.QL_FMRECEIPT_FUND = result.GET_FUND;
          opData.trigger("QL_FMRECEIPT_FUND");
          //判斷下拉是否有資料、原選取值是否還可選
          if (
            opData.QL_FMRECEIPT_FUND != "" &&
            opData.QL_FMRECEIPT_FUND.filter(
              (item) => item.KEY === searchData.FMRECEIPT_FUND
            ) == null
          ) {
            //預設帶入第一筆
            searchHookForm.setValue(
              "searchData.FMRECEIPT_FUND",
              opData.QL_FMRECEIPT_FUND[0].KEY
            );
            searchHookForm.trigger("searchData.FMRECEIPT_FUND");
          }
        })
        .catch((error) => {
          console.log(error);
        });
    }
  };

  //年度→基金別下拉(編輯)
  const GET_DL_FUND = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["FMRECEIPT_YYMM"] = editRow.FMRECEIPT_YYMM.substr(0, 3);
    doQuOther(progNo, l_delta)
      .then((result) => {
        opData.DL_FMRECEIPT_FUND = result.GET_FUND;
        //判斷下拉是否有資料
        if (
          opData.DL_FMRECEIPT_FUND != null &&
          opData.DL_FMRECEIPT_FUND.length > 0
        ) {
          //假設原本有資料但在下拉找不到符合的就預設帶入第一筆
          if (
            opData.DL_FMRECEIPT_FUND.filter(
              (item) => item.KEY === editRow.FMRECEIPT_FUND
            ).length == 0
          ) {
            masterHookForm.setValue(
              "editRow.FMRECEIPT_FUND",
              opData.DL_FMRECEIPT_FUND[0]["KEY"]
            );
            masterHookForm.trigger("editRow.FMRECEIPT_FUND");
          }
        } else {
          masterHookForm.setValue("editRow.FMRECEIPT_FUND", "");
          masterHookForm.trigger("editRow.FMRECEIPT_FUND");
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //拷貝上個月資料檢查
  const BTN_COPY_CHECK = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "BTN_COPY_CHECK";
    l_delta.oldRow["FMRECEIPT_YYMM"] = FMRECEIPT_YYMM;
    l_delta.oldRow["FMRECEIPT_FUND"] = FMRECEIPT_FUND;
    doQuOther(progNo, l_delta)
      .then((result) => {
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
            .then(function (result) {
              if (result.isConfirmed) {
                BTN_COPY(); //拷貝上個月資料
              }
            });
        } else {
          BTN_COPY(); //拷貝上個月資料
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //拷貝上個月資料
  const BTN_COPY = function () {
    var l_delta = newDeltaQuOther();
    l_delta.name = "BTN_COPY"; //指定查詢
    l_delta.oldRow["YEAR"] = FMRECEIPT_YYMM.substr(0, 3);
    l_delta.oldRow["MM"] = FMRECEIPT_YYMM.substr(3, 2);
    l_delta.oldRow["FUND"] = FMRECEIPT_FUND;
    doQuOther(progNo, l_delta)
      .then((result) => {
        if (result.msg == "") {
          swal
            .fire({
              title: "資料拷貝完成！",
              text: "",
              icon: "success",
            })
            .then(() => {
              events.doSearch();
            });
        } else {
          swal.fire({
            title: result.msg,
            text: "",
            icon: "error",
          });
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //更新活儲金額檢查
  const BTN_UPDATE_CHECK = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "BTN_UPDATE_CHECK";
    l_delta.oldRow["FMRECEIPT_YYMM"] = FMRECEIPT_YYMM;
    l_delta.oldRow["FMRECEIPT_FUND"] = FMRECEIPT_FUND;
    doQuOther(progNo, l_delta)
      .then((result) => {
        if (result.cnt === "0") {
          swal.fire({
            title: "本月份無活期存款資料！",
            text: "",
            icon: "info",
          });
        } else {
          BTN_UPDATE(); //更新活儲金額
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //更新活儲金額
  const BTN_UPDATE = function () {
    var l_delta = newDeltaQuOther();
    l_delta.name = "BTN_UPDATE"; //指定查詢
    l_delta.oldRow["YEAR"] = FMRECEIPT_YYMM.substr(0, 3);
    l_delta.oldRow["MM"] = FMRECEIPT_YYMM.substr(3, 2);
    l_delta.oldRow["FUND"] = FMRECEIPT_FUND;
    doQuOther(progNo, l_delta)
      .then((result) => {
        if (result.msg == "") {
          swal
            .fire({
              title: "活儲金額更新完成！",
              text: "",
              icon: "success",
            })
            .then({
              //doSearch();
            });
        } else {
          swal.fire({
            title: result.msg,
            text: "",
            icon: "error",
          });
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  return (
    <>
      <MLayout
        title={`3.3.1.1.銀行存款科目明細維護(COFAD033F)`}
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
        {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
        <MLayout.rightNavBtn>
          {
            <>
              <div
                className={`btn-section w-1/2 sm:w-1/2 md:w-2/5 lg:w-1/4 xl:w-1/6`}
              >
                <button
                  className={`web-btn btn-main`}
                  id="btnData"
                  onClick={() => BTN_COPY_CHECK()}
                  disabled={FLAG === "1"}
                >
                  <span>
                    <FontAwesomeIcon icon={faCopy} />
                  </span>
                  <span>拷貝上個月資料</span>
                </button>
              </div>
              <div
                className={`btn-section w-1/2 sm:w-1/2 md:w-2/5 lg:w-1/6 xl:w-1/6`}
              >
                <button
                  className={`web-btn btn-main`}
                  id="btnSearch1"
                  onClick={() => BTN_UPDATE_CHECK()}
                  disabled={FLAG === "1"}
                >
                  <span>
                    <FontAwesomeIcon icon={faRotate} />
                  </span>
                  <span>更新活儲金額</span>
                </button>
              </div>
            </>
          }
        </MLayout.rightNavBtn>

        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">會計年月</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={FMRECEIPT_YYMM}
                setValue={setFMRECEIPT_YYMM}
                type="text"
                placeholder="會計年月"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">基金別</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={FMRECEIPT_FUND_NM}
                setValue={setFMRECEIPT_FUND_NM}
                type="text"
                placeholder="基金別"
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
              name="editRow.FMRECEIPT_YYMM"
              rules={{
                required: { value: true, message: "【會計年月】不可空白!" },
                maxLength: { value: 5, message: "超過5字" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      會計年月
                    </label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      onChange={() => GET_DL_FUND()}
                      setValue={onChange}
                      type="number"
                      placeholder="會計年月"
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_FUND"
              rules={{
                required: { value: true, message: "【基金別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-1 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      {" "}
                      基金別
                    </label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FMRECEIPT_FUND}
                      placeholder="基金別"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_BANKNO"
              rules={{
                required: { value: true, message: "【銀行編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      {" "}
                      銀行編號
                    </label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-5">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FMRECEIPT_BANKNO}
                      placeholder="銀行編號"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_ACCOUNTNO"
              rules={{
                required: { value: true, message: "【帳號】不可空白!" },
                maxLength: { value: 15, message: "超過15字" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      {" "}
                      帳號
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-6 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      placeholder="帳號"
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_KIND1"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-2 xl:col-span-2 col-start-10 sm:col-start-10 md:col-start-11 lg:col-start-7 xl:col-start-6 ml-[-20px] flex items-center">
                    {/* <CheckboxGroup
                      items={kind1}
                      onSelectedValue={onChange}
                      selectedValues={value??[]}
                    /> */}
                    {/* <Checkbox text="國庫帳戶" value={'1'} onChange={onChange} checked={value == '1'}/> */}
                    <Checkbox text="國庫帳戶" trueValue={'1'} falseValue={'0'} onChange={onChange} selectedValue={value}/>
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_ACCOUNTNA"
              rules={{
                required: { value: true, message: "【專戶名稱】不可空白!" },
                maxLength: { value: 40, message: "超過40字" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      專戶名稱
                    </label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-5">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      placeholder="專戶名稱"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_BDATE"
              rules={{
                required: { value: true, message: "【日期起迄】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      日期起迄
                    </label>
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-2">
                    <DatePicker
                      value={value ?? ''}
                      setValue={onChange}
                      max={editRow?.FMRECEIPT_EDATE}
                      placeholder={"起始時間"} locale={"tw"}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_EDATE"
              rules={{
                required: { value: true, message: "【日期起迄】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div
                    className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1 control-title"
                    style={{ textAlign: "center" }}
                  >
                    <label className="control-label">~</label>
                    <ErrorIcon error={error} />
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-2">
                    <DatePicker
                      value={value ?? ''}
                      setValue={onChange}
                      min={editRow?.FMRECEIPT_BDATE}
                      placeholder={"結束時間"} locale={"tw"}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_KIND"
              rules={{
                required: { value: true, message: "【存款種類】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      存款種類
                    </label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FMRECEIPT_KIND}
                      placeholder="存款種類"
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_KIND2"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label">利率別</label>
                  </div>
                  <div className="flex items-center col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-2 xl:col-span-2 xl:col-start-6 ml-[-20px]">
                    <RadioGroup
                      items={[
                        { KEY: "1", DESC: "固定" },
                        { KEY: "2", DESC: "機動" },
                      ]}
                      selectedValue={value}
                      onSelectedValue={onChange}
                      className="flex gap-5"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_RATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">利率</label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      placeholder="利率"
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_AMT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">金額</label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      placeholder="金額"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FMRECEIPT_CAUSE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">未存代庫之理由欄</label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FMRECEIPT_CAUSE}
                      placeholder="未存代庫之理由欄"
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/* <CheckboxGroup items={[{text:'a',value:'1'},{text:'b',value:'2'}]} selectedValues={testSelectedItems} onSelectedValue={setTestSelectedItems}/> */}
          <CheckboxGroup items={[{text:'a',value:'1',trueValue:'1',falseValue:'0'},{text:'b',value:'2',trueValue:'2',falseValue:'-1'}]} 
          selectedValues={testSelectedItems} onSelectedValue={setTestSelectedItems} isTrueFalseValue/>
          {
            testSelectedItems.map((i)=>{
              return <span>{i}</span>
            })
          }
        </MLayout.panelMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className="w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.FMRECEIPT_YYMM"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-3 control-title">
                    <label className={`control-label`}>會計年月</label>
                  </div>
                  {
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-2">
                      <Input
                        value={value ?? ""}
                        onChange={GET_QL_FUND(value)}
                        setValue={onChange}
                        type="number"
                        placeholder="會計年月"
                      />
                    </div>
                  }
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.FMRECEIPT_FUND"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-3 control-title">
                    <label className={`control-label`}>基金別</label>
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-8">
                    {
                      <DropDown
                        value={value ?? ""}
                        setValue={onChange}
                        clearable={true}
                        data={opData.QL_FMRECEIPT_FUND}
                      />
                    }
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
