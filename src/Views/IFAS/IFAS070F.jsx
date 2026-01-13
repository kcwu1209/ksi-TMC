/**
 * 程式名稱：沖帳資料
 * 系統代號：IFAS070F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useContext } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { KsiEnum } from "../../Common/Config";
import { Checkbox } from "../../Component/Checkbox";
import { QuModalContext } from "../../Component/QuModal";
import { nvl } from "../../Common/Function";
import { isEmpty } from "../../Common/Function";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencil, faXmark } from "@fortawesome/free-solid-svg-icons";

const Index = ({ isMultiSelect = false, isAutoSearch = false }) => {
  //說明
  // 1. api路徑設定目前在 "src/Common/Const.js  調整BASEURL "
  // 2. 編輯頁 及 搜尋頁 是使用 react hook form  (https://react-hook-form.com/)
  //    用原生原件可以不用Controller 這部分可以自行查詢 react hook form 的使用方法
  // 3. 要操作 編輯 或 查詢欄位 使用  react hook form =>
  //    取資料 => getValues("editRow") 可以取到整個物件  ,  設定資料 =>  setValue("searchData") or reset() 可以reset formstate (詳細請參考官方文件)
  // 4. btnTypes 因為之前定義在MVC index Action 所以目前先自己傳入 數字比照後端 NavBtn Enum
  // 5. 有些元件因配合 國興前端的操作 及 後端API 資料屬性 所以程式有做些微調整
  //(必要)  1. axios 會使用 (/api/api${progNo}/init)  程式代碼 傳入Mlayout元件
  const progNo = "IFAS070F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "DTICT_CHK",
      width: "50px",
      header: "選擇",
      itemTemplate: (rawData, rowIdx) => {
        return (
          <Controller
            control={masterBatchHookForm.control}
            key={masterBatchEditRowsHook.fields[rowIdx]?.id}
            name={`editRows[${rowIdx}].DTICT_CHK`}
            render={({ field }) => (
              <div className="flex flex-wrap">
                <div className="w-full md:w-full">
                  <Checkbox
                    value={field.value}
                    selectedValue={field.value}
                    trueValue="Y"
                    falseValue="N"
                    onChange={(e) => {
                      field.onChange(e);
                      onSel(e, rawData, rowIdx); // 觸發 onSel 事件
                    }}
                  />
                </div>
              </div>
            )}
          />
        );
      },
    },
    {
      field: "DTICT_AMT",
      width: "100px",
      header: "沖帳金額",
      itemTemplate: (rawData, rowIdx) => {
        return (
          <Controller
            control={masterBatchHookForm.control}
            key={masterBatchEditRowsHook.fields[rowIdx]?.id}
            name={`editRows[${rowIdx}].DTICT_AMT`}
            render={({ field: { onChange, value } }) => {
              value = value ?? "";

              return (
                <div className="flex flex-wrap">
                  <div className="w-full md:w-w-full">
                    <Input
                      type="number"
                      value={value}
                      setValue={onChange}
                      isThousandedNumber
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
      field: "DTICT_AMT_DC",
      width: "100px",
      header: "未沖帳金額",
      type: "money",
    },
    {
      field: "DTICT_MEMO",
      width: "250px",
      header: "摘要",
    },
    {
      field: "DTICT_RELATE_NM",
      width: "150px",
      header: "相關帳戶",
    },
    {
      field: "DTICT_YEAR_TYPE",
      width: "45px",
      header: "年度",
    },
    {
      field: "DTICT_DATE_TYPE",
      width: "95px",
      header: "傳票日期",
      type: "date",
    },
    {
      field: "DTICT_VCHRNOS",
      width: "180px",
      header: "傳票號碼",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 11];
  //(必要)  4. panelMaster hookform 傳入Mlayout元件
  const masterHookForm = useForm();
  //(開啟批次儲存時必要)
  const masterBatchHookForm = useForm();
  const masterBatchEditRowsHook = useFieldArray({
    control: masterBatchHookForm.control,
    name: "editRows",
  });
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();

  // (選) 目前opData (object) 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status (KsiEnum.status)   set方法必須傳入MLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData (目前這頁的grid陣列資料 不共享Mlayout裡的rowdata)  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (選) 目前選中的RowData (該筆資料object 不共享Mlayout裡的selection)  set方法必須傳入MLayout setSelection props
  const [selection, setSelection] = useState({});
  const editRow = masterHookForm.getValues("editRow");
  const searchData = searchHookForm.getValues("searchData");
  const {
    show,
    setShow,
    sender,
    quModalCallbackedEvent,
    quModalCallbackingEvent,
    // isMultiSelect,
    // isAutoSearch,
    setQuModalInitedEvent,
  } = useContext(QuModalContext) || {};

  const [TIME, setTIME] = useState(1);

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {
      searchHookForm.setValue("searchData.DTICT_MEMO", "");
      searchHookForm.setValue("searchData.DTICT_AMT", "");
    },
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: () => {},
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
      //迴圈比對,如果displayRow.ERECT_VCHRNO有資料的話
      if (
        searchHookForm.getValues("displayRow.ERECT_VCHRNO") != "" ||
        searchHookForm.getValues("displayRow.ERECT_OPNO") != ""
      ) {
        let ERECT_OPNO_SEQ = searchHookForm
          .getValues("searchData.DTICT_OPNO_SEQ")
          .split(",");
        let ERECT_OPNO = searchHookForm
          .getValues("displayRow.ERECT_OPNO")
          .split(",");
        let ERECT_VCHRNO_SEQ = searchHookForm
          .getValues("searchData.DTICT_VCHRNO_SEQ")
          .split(",");
        let ERECT_VCHRNO = searchHookForm
          .getValues("displayRow.ERECT_VCHRNO")
          .split(",");
        let ERECT_SEQ = searchHookForm
          .getValues("displayRow.ERECT_SEQ")
          .toString()
          .split(",");
        let ERECT_AMT = searchHookForm
          .getValues("displayRow.ERECT_AMT")
          .toString()
          .split(",");
        let k = 0;
        let j = ERECT_OPNO.length - 1;
        for (let i = 0; i < a_arg.masterData.length; i++) {
          if (
            a_arg.masterData[i].DTICT_OPNO.trim() == ERECT_OPNO[k].trim() &&
            a_arg.masterData[i].DTICT_SEQ == ERECT_SEQ[k]
          ) {
            a_arg.masterData[i].DTICT_CHK = "Y";
            a_arg.masterData[i].DTICT_AMT = ERECT_AMT[k];
            //109.06.04 分轉的轉製傳票(首長交接迴轉),實際上還沒沖,但要帶出已勾選的樣式,故將ERECT_VCHRNO_SEQ傳空白,代表無須加總
            a_arg.masterData[i].DTICT_AMT_DC =
              ERECT_VCHRNO_SEQ[k] == ""
                ? a_arg.masterData[i].DTICT_AMT_DC
                : parseFloat(a_arg.masterData[i].DTICT_AMT_DC) +
                  parseFloat(ERECT_AMT[k]);
            k++;
          }
          masterBatchHookForm.setValue("editRows", a_arg.masterData);
          if (k == 1) {
            return;
          }
        }
      }
      if (TIME == 1) {
        searchHookForm.setValue("searchData.DTICT_RELATE", "");
        setTIME(0);
      }
    },
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {},
    /**
     * 查詢畫面點擊進編輯畫面 edited
     * @param {Array} a_arg
     */
    edited: () => {},
    //禁用雙點擊事件
    editing: (a_arg) => {
      a_arg.cancel = true;
    },
    /**
     * 捲動事件 scrolled
     * @param {Array} a_arg
     */
    scrolled: () => {},
    /**
     * 存檔前事件 posting
     * @param {Array} a_arg
     */
    posting: (a_arg) => {
      let MSG = "";
      if (MSG != "") {
        swal.fire(MSG, "", "warning");
        a_arg.cancel = true;
        a_arg.isShowMessage = false;
        return;
      }
      if (a_arg.status == KsiEnum.status.insert) {
        //  $window.alert('來自新增 ');
      } else if (a_arg.status == KsiEnum.status.edit) {
        // $window.alert('來自修改 ');
      }
    },
    /**
     * 存檔錯誤訊息 posting
     * @param {Array} a_arg
     */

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
    deleting: () => {},
    deleted: () => {},
    copying: () => {},
    copyed: () => {},
    quModalInited: (a_arg) => {
      searchHookForm.setValue(
        "searchData.DTICT_CMP",
        nvl(a_arg.oldRow["CMP"], "")
      );
      searchHookForm.setValue(
        "searchData.DTICT_CODE",
        nvl(a_arg.oldRow["CODE"], "")
      );
      searchHookForm.setValue(
        "searchData.DTICT_RELATE",
        nvl(a_arg.oldRow["RELATE"], "")
      );
      searchHookForm.setValue(
        "searchData.DTICT_OPNO_SEQ",
        nvl(a_arg.oldRow["ERECT_OPNO_SEQ"], "")
      );
      searchHookForm.setValue(
        "displayRow.ERECT_OPNO",
        nvl(a_arg.oldRow["ERECT_OPNO"], "")
      );
      searchHookForm.setValue(
        "searchData.DTICT_VCHRNO_SEQ",
        nvl(a_arg.oldRow["ERECT_VCHRNO_SEQ"], "")
      );
      searchHookForm.setValue(
        "displayRow.ERECT_VCHRNO",
        nvl(a_arg.oldRow["ERECT_VCHRNO"], "")
      );
      searchHookForm.setValue(
        "displayRow.ERECT_SEQ",
        nvl(a_arg.oldRow["ERECT_SEQ"], "")
      );
      searchHookForm.setValue(
        "displayRow.ERECT_AMT",
        nvl(a_arg.oldRow["ERECT_AMT"], "")
      );
      searchHookForm.setValue("searchData.DTICT_MEMO", "");
      searchHookForm.setValue("searchData.DTICT_AMT", "");
      setTIME(1);
      if (isAutoSearch) events.doSearch();
    },
    /**
     * QuModal查詢子視窗顯示事件 quModaling 設定查詢子視窗屬性及預設參數
     * @param {Array} a_arg
     */
    quModaling: () => {},
  };
  // //勾選事件
  const onSel = function (e, rawData, rowIdx) {
    if (e == "Y") {
      masterBatchHookForm.setValue(
        `editRows[${rowIdx}].DTICT_AMT`,
        rawData.DTICT_AMT_DC
      );
    } else {
      masterBatchHookForm.setValue(`editRows[${rowIdx}].DTICT_AMT`, "0");
    }
  };
  //確定btn 將資料帶回
  const doCopyData = function () {
    let a_row = {};
    let DTICT_OPNO = "",
      DTICT_OPDEPT = "",
      DTICT_VCHRNO = "",
      DTICT_SEQ = "",
      DTICT_AMT = "",
      DTICT_TOT_AMT = "",
      DTICT_MEMO = "",
      DTICT_RELATE = "";
    for (let i = 0; i < rowData.length; i++) {
      if (masterBatchHookForm.getValues(`editRows[${i}].DTICT_CHK`) == "Y") {
        DTICT_OPDEPT += rowData[i].DTICT_OPDEPT + ",";
        DTICT_OPNO += rowData[i].DTICT_OPNO + ",";
        DTICT_VCHRNO += rowData[i].DTICT_VCHRNO + ",";
        DTICT_SEQ += rowData[i].DTICT_SEQ + ",";
        DTICT_AMT +=
          parseFloat(
            masterBatchHookForm.getValues(`editRows[${i}].DTICT_AMT`)
          ) + ",";
        DTICT_TOT_AMT +=
          parseFloat(
            masterBatchHookForm.getValues(`editRows[${i}].DTICT_AMT`)
          ) + ",";
        DTICT_MEMO += rowData[i].DTICT_MEMO + "^";
        //DTICT_MEMO = (DTICT_MEMO == "") ? rowData[i].DTICT_MEMO : "N";
        DTICT_RELATE += isEmpty(rowData[i].DTICT_RELATE_NM)
          ? ""
          : rowData[i].ARELATION_CODE + ",";
      }
    }
    //有可能一次沖多筆,要用字串以','串起來紀錄[有勾選的才算,還要計算總額]
    a_row["DTICT_OPDEPT"] = DTICT_OPDEPT; //傳票號碼 年度+傳票類別+流水號 不會重複
    a_row["DTICT_OPNO"] = DTICT_OPNO; //傳票號碼 年度+傳票類別+流水號 不會重複
    a_row["DTICT_VCHRNO"] = DTICT_VCHRNO; //傳票號碼 年度+傳票類別+流水號 不會重複
    a_row["DTICT_SEQ"] = DTICT_SEQ; //項次
    a_row["DTICT_AMT"] = DTICT_AMT; //金額
    a_row["DTICT_TOT_AMT"] = DTICT_TOT_AMT; //總金額
    a_row["DTICT_MEMO"] = DTICT_MEMO; //只有資料為一筆才帶回,否則為空白
    a_row["ARELATION_NO"] = DTICT_RELATE; //只有資料為一筆才帶回,否則為空白
    a_row["DTICT_CODE"] = searchHookForm.getValues("searchData.DTICT_CODE");
    // doGetRow_dblClick(a_row);
    events.doGetRow_dblClick(a_row);
    // if (rowData) {
    //   quModalCallbackedEvent({
    //     data: rowData,
    //     dst: "btn_IFAS070F",
    //     oldRow: a_row,
    //   });
    //   setShow(false); //選擇後關閉視窗
    // }
  };

  return (
    <>
      <MLayout
        title={`沖帳資料(IFAS070F)`}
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
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => doCopyData()}
                >
                  <FontAwesomeIcon icon={faPencil} />
                  <span>確定</span>
                </button>
              </div>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => setShow(false)}
                >
                  <FontAwesomeIcon icon={faXmark} />
                  <span>離開</span>
                </button>
              </div>
            </>
          }
        </MLayout.rightNavBtn>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.DTICT_AMT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-4 control-title">
                    <label className="control-label">未沖帳金額</label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-5">
                    <Input value={value} setValue={onChange} type="text" />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.DTICT_MEMO"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-4 control-title">
                      <label className="control-label">摘要</label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-5">
                      <Input value={value} setValue={onChange} type="text" />
                    </div>
                  </div>
                </>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.DTICT_RELATE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title">
                      <label className="control-label">相關帳戶</label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-5">
                      <Input value={value} setValue={onChange} type="text" />
                    </div>
                  </div>
                </>
              )}
            />
          </div>
        </MLayout.panelSearch>
      </MLayout>
    </>
  );
};

export default Index;
