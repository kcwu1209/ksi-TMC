/**
 * 程式名稱：查詢廠商/個人銀行帳戶程式(使用程式:FNH0160F)
 * 系統代號：FNJ0160F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useEffect, useContext } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { doQuOther, doRefreshOpData, COMMONREQUEST } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown";
import { Checkbox } from "../../Component/Checkbox";
import { isEmpty } from "../../Common/Function";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons/faDownload";
import { _doPrint } from "../../Layout/mylib";
import { nvl } from "../../Common/Function";
import { QuBtn } from "../../Component/QuModal";
const Index = () => {
  //說明
  // 1. api路徑設定目前在 "src/Common/Const.js  調整BASEURL "
  // 2. 編輯頁 及 搜尋頁 是使用 react hook form  (https://react-hook-form.com/)
  //    用原生原件可以不用Controller 這部分可以自行查詢 react hook form 的使用方法
  // 3. 要操作 編輯 或 查詢欄位 使用  react hook form =>
  //    取資料 => getValues("editRow") 可以取到整個物件  ,  設定資料 =>  setValue("searchData") or reset() 可以reset formstate (詳細請參考官方文件)
  // 4. btnTypes 因為之前定義在MVC index Action 所以目前先自己傳入 數字比照後端 NavBtn Enum
  // 5. 有些元件因配合 國興前端的操作 及 後端API 資料屬性 所以程式有做些微調整

  //(必要)  1. axios 會使用 (/api/api${progNo}/init)  程式代碼 傳入Mlayout元件
  const progNo = "FNJ0160F"; //COFAA040F

  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "YN_DEL",
      width: "60px",
      header: "選取",
      itemTemplate: (rawData, rowIdx) => {
        return (
          <Controller
            control={masterBatchHookForm.control}
            key={masterBatchEditRowsHook.fields[rowIdx]?.id}
            name={`editRows[${rowIdx}].YN_DEL`}
            render={({ field }) => (
              <div className="flex justify-center">
                <button className="flex items-center">
                  <FontAwesomeIcon icon={faDownload} />
                </button>
              </div>
            )}
          />
        );
      },
    },
    {
      field: "HOP_ID",
      width: "160px",
      header: "廠商/個人證號",
    },
    {
      field: "HOP_NAME",
      width: "160px",
      header: "廠商/個人名稱",
    },
    {
      field: "HOP_BANKCD",
      width: "80px",
      header: "銀行代碼",
      //   itemTemplate: (rawData, rowIdx) => {
      //     return (
      //       <Controller
      //         control={masterBatchHookForm.control}
      //         key={masterBatchEditRowsHook.fields[rowIdx]?.id}
      //         name={`editRows[${rowIdx}].ACONTTI_PRINT`}
      //         render={({ field }) => (
      //           <div className="flex flex-wrap">
      //             <div className="w-full md:w-full">
      //               <Checkbox
      //                 value={field.value}
      //                 selectedValue={field.value}
      //                 trueValue="1"
      //                 falseValue="0"
      //                 onChange={field.onChange}
      //               />
      //             </div>
      //           </div>
      //         )}
      //       />
      //     );
      //   },
    },
    {
      field: "HOP_BRANCD",
      width: "80px",
      header: "分行代碼",
    },
    {
      field: "HOP_BANKCD_C",
      width: "180px",
      header: "銀行名稱",
    },
    {
      field: "HOP_BRANCD_C",
      width: "120px",
      header: "分行名稱",
    },
    {
      field: "HOP_ACNUM",
      width: "160px",
      header: "帳號",
    },
    {
      field: "HOP_ACNAM",
      width: "260px",
      header: "戶名",
      //   itemTemplate: (rawData, rowIdx) => {
      //     return (
      //       <Controller
      //         control={masterBatchHookForm.control}
      //         key={masterBatchEditRowsHook.fields[rowIdx]?.id}
      //         name={`editRows[${rowIdx}].ACONTTI_JUMP_PAGE`}
      //         render={({ field: { onChange, value } }) => {
      //           value = value ?? "";

      //           return (
      //             <div className="flex flex-wrap">
      //               <div className="w-full md:w-w-full">
      //                 <Input
      //                   value={value}
      //                   setValue={onChange}
      //                   type="number"
      //                   disabled={rawData["ACONTTI_LEVEL"] == "1"}
      //                 />
      //               </div>
      //             </div>
      //           );
      //         }}
      //       />
      //     );
      //   },
    },
    {
      field: "BANK_NAME",
      width: "0px",
      header: "銀行名",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；999：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 8, 9, 11];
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
  const displayRowHookForm = useForm();

  // (選) 目前opData (object) 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status (KsiEnum.status)   set方法必須傳入MLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData (目前這頁的grid陣列資料 不共享Mlayout裡的rowdata)  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (選) 目前選中的RowData (該筆資料object 不共享Mlayout裡的selection)  set方法必須傳入MLayout setSelection props
  const [selection, setSelection] = useState({});
  const displayRow = displayRowHookForm.watch("displayRow");
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");

  const [YEAR, setYEAR] = useState("");
  const [FUND, setFUND] = useState("");
  const [FUND_NM, setFUND_NM] = useState("");
  const [TYPE, setTYPE] = useState("");

  //const { showloading, setshowloading } = useContext(LoadingContext);

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      events.doSearch();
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
    searched: (a_arg) => {},
    searched_error: () => {},
    inserted: (a_arg) => {
      //設定欄位預設值
      let newRow = true;
      masterHookForm.setValue("editRow.HOP_ID", searchData.HOP_ID);
      masterHookForm.setValue("editRow.HOP_NAME", searchData.HOP_NAME);
      masterHookForm.setValue("editRow.HOP_DSEQ", "");
    },
    posting: () => {},
    //禁用雙點擊事件
    editing: (a_arg) => {
      a_arg.cancel = true;
    },
    /**
     * 開始執行列印 printing
     * @param {Array} a_arg
     */
    printing: () => {},
    /**
     * 執行列印後事件 printed
     * @param {Array} a_arg
     */
    printed: () => {},
    quModalInited: (a_arg) => {
      searchHookForm.setValue(
        "searchData.HOP_ID",
        nvl(a_arg.oldRow["HOP_ID"], "")
      );
      searchHookForm.setValue(
        "searchData.HOP_NAME",
        nvl(a_arg.oldRow["HOP_NAME"], "")
      );
      events.doSearch();
    },
    quModaling: (a_arg) => {
      if (a_arg.sender == "btnGet_BANKCD".toUpperCase()) {
        a_arg.oldRow.BANK_NO = editRow.HOP_BANKCD + editRow.HOP_BRANCD;
      }
    },
    quModalCallbacked: (a_arg) => {
      if (
        a_arg.sender == "FNJ0180Q".toUpperCase() &&
        a_arg.dst == "btnGet_BANKCD".toUpperCase()
      ) {
        var BANK_CODE = nvl(a_arg.oldRow["BANK_CODE"], "");
        masterHookForm.setValue(
          "editRow.HOP_BANKCD",
          BANK_CODE.substring(0, 3)
        );
        masterHookForm.setValue("editRow.HOP_BRANCD", BANK_CODE.substring(3));
        masterHookForm.setValue(
          "editRow.HOP_BANKNM",
          a_arg.oldRow["BANK_NAME"]
        );
      }
    },
  };
  //select-銀行代碼,避免預設值無顯示
  const getBANK_NO = function (BANK_NO, queryType) {
    if (BANK_NO == null || BANK_NO == "") {
      return "--請選擇--";
    } else {
      return $.grep(opData.QL_BANK_NO, function (e) {
        return e.KEY == BANK_NO;
      })[0].DESC;
    }
  };

  const HOP_BANKCODEchanged = function (BANK_CD, BRAN_CD) {
    if (/*BANKCD.legnth == 3*/ BANK_CD.charAt(2) && BRAN_CD.length == 4) {
      var l_delta = newDeltaQuOther();
      l_delta.name = "GET_BANK_NAME";
      l_delta.oldRow.BANK_CD = BANK_CD;
      l_delta.oldRow.BRAN_CD = BANK_CD + BRAN_CD;

      doQuOther(progNo, l_delta).then(function (a_result) {
        if (a_result.Error == "0") {
          masterHookForm.setValue("editRow.BANK_NAME", a_result.BANK_NAME);
          masterHookForm.setValue("editRow.HOP_BANKNM", a_result.BRAN_NAME);
        } else if (a_result.Error == "1") {
          masterHookForm.setValue("editRow.BANK_NAME", "");
          masterHookForm.setValue("editRow.HOP_BANKNM", "");
        }
      });
    }
  };
  //批次存檔
  const SAVE = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "SAVE"; //指定那一個查詢
    let ACONTTI_PRINT = "",
      ACONTTI_FLAG = "",
      ACONTTI_NO = "",
      ACONTTI_JUMP_PAGE = "",
      ACONTTI_PAGE_START = "",
      ACONTTI_PAGE_END = "";
    for (let i = 0; i < rowData.length; i++) {
      ACONTTI_NO =
        ACONTTI_NO +
        (!isEmpty(rowData[i].ACONTTI_NO)
          ? rowData[i].ACONTTI_NO + ","
          : "" + ","); //序號
      ACONTTI_PRINT =
        ACONTTI_PRINT +
        (!isEmpty(rowData[i].ACONTTI_PRINT)
          ? rowData[i].ACONTTI_PRINT + ","
          : "" + ","); //是否列印
      ACONTTI_FLAG =
        ACONTTI_FLAG +
        (!isEmpty(rowData[i].ACONTTI_FLAG)
          ? rowData[i].ACONTTI_FLAG + ","
          : "" + ","); //顯示目次
      ACONTTI_JUMP_PAGE =
        ACONTTI_JUMP_PAGE +
        (!isEmpty(rowData[i].ACONTTI_JUMP_PAGE)
          ? rowData[i].ACONTTI_JUMP_PAGE + ","
          : "" + ","); //空白頁
      ACONTTI_PAGE_START =
        ACONTTI_PAGE_START +
        (!isEmpty(rowData[i].ACONTTI_PAGE_START)
          ? rowData[i].ACONTTI_PAGE_START + ","
          : "" + ","); //起始頁
      ACONTTI_PAGE_END =
        ACONTTI_PAGE_END +
        (!isEmpty(rowData[i].ACONTTI_PAGE_END)
          ? rowData[i].ACONTTI_PAGE_END + ","
          : "" + ","); //結束頁
    }
    l_delta.oldRow["YEAR"] = YEAR; //年度
    l_delta.oldRow["FUND"] = FUND; //基金別
    l_delta.oldRow["ACONTMI_NO"] = TYPE; //類型
    l_delta.oldRow["ACONTTI_NO"] = ACONTTI_NO;
    l_delta.oldRow["ACONTTI_PRINT"] = ACONTTI_PRINT;
    l_delta.oldRow["ACONTTI_FLAG"] = ACONTTI_FLAG;
    l_delta.oldRow["ACONTTI_JUMP_PAGE"] = ACONTTI_JUMP_PAGE;
    l_delta.oldRow["ACONTTI_PAGE_START"] = ACONTTI_PAGE_START;
    l_delta.oldRow["ACONTTI_PAGE_END"] = ACONTTI_PAGE_END;
    doQuOther(progNo, l_delta).then((a_result) => {
      if (a_result.MSG == "批次存檔失敗!") {
        swal.fire(a_result.MSG + "<br/>" + a_result.ERROR, "", "error");
      } else {
        swal.fire("存檔成功!", "", "success");
      }
    });
  };

  return (
    <>
      <MLayout
        title={`查詢廠商/個人銀行帳戶程式`}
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
        paginator={true}
        resizableColumns
      >
        <MLayout.panelGridMasterBelow>
          <div style={{ backgroundColor: "#feffdf", padding: "30px" }}>
            <div className="grid grid-cols-12 mb-2">
              <Controller
                control={masterHookForm.control}
                name="editRow.HOP_NAME"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-1 xl:col-span-2 control-title">
                      <label className="control-label">廠商/個人名稱</label>
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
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
                name="editRow.HOP_ACNUM"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-1 xl:col-span-1 control-title">
                      <label className="control-label">銀行帳號</label>
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="editRow.HOP_ACNAM"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-1 xl:col-span-1 control-title">
                      <label className="control-label">銀行戶名</label>
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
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
            <div className="grid grid-cols-12">
              <Controller
                control={masterHookForm.control}
                name="editRow.HOP_BANKCD"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-1 xl:col-span-2 control-title">
                      <label className="control-label">銀行代碼</label>
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="editRow.HOP_BRANCD"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-1 xl:col-span-1 control-title">
                      <label className="control-label">分行代碼</label>
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                      />
                    </div>
                  </>
                )}
              />
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 ml-3">
                {/* <QuBtn
                  sender={"btn_FNJ160F"}
                  quModalCallbackedEvent={events.quModalCallbacked}
                  quModalCallbackingEvent={events.quModalCallbacking}
                  quModalingEvent={events.quModaling}
                  btnElement={
                    <button
                      id="btnFNJ160F"
                      className="web-btn btn-main"
                      disabled={status === KsiEnum.status.browse}
                    >
                      選擇銀行
                    </button>
                  }
                >
                  <FNJ160F isMultiSelect={false} isAutoSearch={true} />
                </QuBtn> */}
              </div>
              <Controller
                control={masterHookForm.control}
                name="editRow.HOP_BANKNM"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-1 xl:col-span-1 control-title">
                      <label className="control-label">銀行名稱</label>
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-3">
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
          </div>
        </MLayout.panelGridMasterBelow>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.HOP_ID"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label`}>廠商/個人證號</label>
                  </div>
                  <div className=" col-span-2 sm:col-span-1 md:col-span-2 lg:col-span-2 xl:col-span-2">
                    {/* <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.YEAR}
                    /> */}
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="editRow.HOP_NAME"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4  control-title pr-4">
                    <label className={`control-label`}>廠商/個人名稱</label>
                  </div>
                  <div className="col-span-7 sm:col-span-4 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    {/* <DropDown
                      value={value ?? []}
                      setValue={onChange}
                      data={opData.FUND}
                    /> */}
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
