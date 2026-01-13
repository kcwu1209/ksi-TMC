/**
 * 程式名稱：收據查詢
 * 系統代號：COFAJ020F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useContext, useState, useEffect } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faPencil, faXmark } from "@fortawesome/free-solid-svg-icons";
import { Checkbox } from "../../Component/Checkbox";
import { QuModalContext } from "../../Component/QuModal";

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
  const progNo = "COFAJ020F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "chk",
      width: "50px",
      header: "選擇",
      itemTemplate: (rawData, rowIdx) => {
        return (
          <Controller
            control={masterBatchHookForm.control}
            key={masterBatchEditRowsHook.fields[rowIdx]?.id}
            name={`editRows[${rowIdx}].chk`}
            render={({ field: { onChange, value }, fieldState: { error } }) => {
              return (
                <div className="flex flex-wrap">
                  <div className="w-full md:w-1/6 control-title"></div>
                  <div className="w-full md:w-w-full">
                    <Checkbox
                      value={value}
                      selectedValue={value}
                      trueValue={"Y"}
                      falseValue={"N"}
                      onChange={onChange}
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
      field: "IT_BMDT",
      width: "100px",
      header: "收據日期",
      type: "date",
    },
    {
      field: "IT_BMNO",
      width: "100px",
      header: "收據單號",
    },
    {
      field: "IT_BMFLAG_NA",
      width: "80px",
      header: "款別",
    },
    {
      field: "STOCK_NAME_CODE",
      width: "100px",
      header: "科別代碼",
    },
    {
      field: "STOCK_NAME",
      width: "100px",
      header: "科別",
    },
    {
      field: "CS_NAME",
      width: "300px",
      header: "廠商(客戶)",
    },
    {
      field: "MA_AMT",
      width: "150px",
      header: "金額",
      type: "money",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  const btnTypes = [];
  //(必要)  4. panelMaster hookform 傳入Mlayout元件
  const masterHookForm = useForm();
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
  // (選) 廣播事件
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");
  //(開啟批次儲存時必要)
  const masterBatchHookForm = useForm();
  const masterBatchEditRowsHook = useFieldArray({
    control: masterBatchHookForm.control,
    name: "editRows",
  });
  const [CHK_NM, setCHK_NM] = useState("");
  const {
    show,
    setShow,
    sender,
    quModalCallbackedEvent,
    quModalCallbackingEvent,
    isMultiSelect,
    isAutoSearch,
    setQuModalInitedEvent,
  } = useContext(QuModalContext) || {};

  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {
      setCHK_NM("全選");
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
      if (a_arg.masterData.length == 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
      } else {
        //預設為全不選
        setCHK_NM("全選");
      }
    },
    searched_error: () => {},
    inserted: () => {},
    posting: () => {},
    deleting: () => {},
    //禁用雙點擊事件
    editing: (a_arg) => {
      a_arg.cancel = true;
    },
    quModalInited: (a_arg) => {
      searchHookForm.setValue("searchData.SUP_YM", a_arg.oldRow["YYMM"]);
      searchHookForm.setValue("searchData.ORGN_CODE", a_arg.oldRow["FUND"]);
      searchHookForm.setValue("searchData.TYPE", a_arg.oldRow["TYPE"]);
      // setFUND(
      //   opData.QL_ORGN_CODE.find((item) => item.KEY === searchData.ORGN_CODE)[0]
      //     .DESC
      // );
      GET_QL_FUND();
      events.doSearch();
    },
  };

  //列印欄位 年度基金別連動
  const GET_QL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow.SUP_YM = searchHookForm
      .getValues("searchData.SUP_YM")
      .substr(0, 3);
    doQuOther(progNo, l_delta)
      .then((result) => {
        const updatedOpData = {
          ...opData,
          QL_ORGN_CODE: result.GET_FUND,
        };
        setOpData(updatedOpData);
        //判斷下拉是否有資料、原選取值是否還可選
        if (
          updatedOpData.QL_ORGN_CODE.length > 0 &&
          !updatedOpData.QL_ORGN_CODE.some(
            (item) => item.KEY === searchData.ORGN_CODE
          )
        ) {
          //預設帶入第一筆
          searchHookForm.setValue(
            "searchData.ORGN_CODE",
            updatedOpData.QL_ORGN_CODE[0].KEY
          );
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //全選按鈕/全部選按鈕
  const allchk = () => {
    if (CHK_NM == "全選") {
      setCHK_NM("全不選");
      const updatedData = rowData.map((row) => ({
        ...row,
        chk: "Y",
      }));
      setRowData(updatedData);
    } else {
      setCHK_NM("全選");
      const updatedData = rowData.map((row) => ({
        ...row,
        chk: "N",
      }));
      setRowData(updatedData);
    }
  };

  //監聽資料(顯示明細資料)
  useEffect(() => {
    masterBatchHookForm.reset({
      editRows: rowData,
    });
  }, [rowData]);

  //加法
  function accAdd(arg1, arg2) {
    var r1, r2, m;
    try {
      r1 = arg1.toString().split(".")[1].length;
    } catch (e) {
      r1 = 0;
    }
    try {
      r2 = arg2.toString().split(".")[1].length;
    } catch (e) {
      r2 = 0;
    }
    m = Math.pow(10, Math.max(r1, r2));
    return (arg1 * m + arg2 * m) / m;
  }

  //確定btn 將資料帶回
  const doCopyData = function (type) {
    let a_row = {};
    //IT_BMFLAG→款別(摘要)；CS_NAME→廠商(摘要)；STOCK_NAME→科別 code；MA_AMT→金額；借貸→DC
    let IT_BMFLAG = "",
      CS_NAME = "",
      STOCK_NAME = "",
      MA_AMT = "",
      DC = "";
    //宣告一個空陣列
    let myData = [];
    let emptyRow = {
      DC: "",
      IT_BMFLAG: "",
      CS_NAME: "",
      MA_AMT: 0,
      STOCK_NAME: "",
    };

    //0：逐筆匯入；1：合併匯入
    if (type == 0) {
      for (let i = 0; i < rowData.length; i++) {
        if (masterBatchHookForm.getValues(`editRows[${i}].chk`) == "Y") {
          for (let j = 0; j < 2; j++) {
            let name;
            if (rowData[i].IT_BMFLAG_NA.substr(0, 1) == "現") {
              name = "110103";
            } else if (rowData[i].IT_BMFLAG_NA.substr(0, 1) == "賒") {
              name = "110303";
            } else {
              name = "210301";
            }
            DC += j == 0 ? "D," : "C,";
            IT_BMFLAG += rowData[i].IT_BMFLAG_NA + ",";
            CS_NAME += rowData[i].CS_NAME + ",";
            STOCK_NAME += (j == 0 ? name : rowData[i].STOCK_NAME_CODE) + ",";
            MA_AMT += rowData[i].MA_AMT + ",";
          }
        }
      }
    } else {
      //先計算有幾個不重複的科目
      for (let i = 0; i < rowData.length; i++) {
        let count = 0;
        if (masterBatchHookForm.getValues(`editRows`)[i].chk == "Y") {
          //判斷myData是否有一樣的科目
          for (let j = 0; j < myData.length; j++) {
            if (rowData[i].STOCK_NAME_CODE == myData[j].STOCK_NAME) {
              count++;
            }
          }
          if (count == 0) {
            let row = JSON.parse(JSON.stringify(emptyRow));
            row["DC"] = "";
            row["IT_BMFLAG"] = null;
            row["CS_NAME"] = null;
            row["MA_AMT"] = 0;
            row["STOCK_NAME"] = rowData[i].STOCK_NAME_CODE;
            myData.push(row);
          }
        }
      }

      //迴圈判斷若同科目則合併資料，備註取第一筆資料
      for (let i = 0; i < rowData.length; i++) {
        if (masterBatchHookForm.getValues(`editRows`)[i].chk === "Y") {
          for (let j = 0; j < myData.length; j++) {
            if (rowData[i].STOCK_NAME_CODE == myData[j].STOCK_NAME) {
              myData[j].MA_AMT = accAdd(myData[j].MA_AMT, rowData[i].MA_AMT);
              myData[j].IT_BMFLAG =
                myData[j].IT_BMFLAG == null
                  ? rowData[i].IT_BMFLAG_NA
                  : myData[j].IT_BMFLAG;
              myData[j].CS_NAME =
                myData[j].CS_NAME == null
                  ? rowData[i].CS_NAME
                  : myData[j].CS_NAME;
            }
          }
        }
      }

      //依照科目代碼排序
      myData.sort(function (a, b) {
        return parseInt(a.STOCK_NAME) - parseInt(b.STOCK_NAME);
      });

      //單筆科目需各自建立借貸資料
      for (let i = 0; i < myData.length; i++) {
        for (let j = 0; j < 2; j++) {
          let name;
          if (myData[i].IT_BMFLAG.substr(0, 1) == "現") {
            name = "110103";
          } else if (myData[i].IT_BMFLAG.substr(0, 1) == "賒") {
            name = "110303";
          } else {
            name = "210301";
          }
          DC += j == 0 ? "D," : "C,";
          IT_BMFLAG += myData[i].IT_BMFLAG + ",";
          CS_NAME += myData[i].CS_NAME + ",";
          STOCK_NAME += (j == 0 ? name : myData[i].STOCK_NAME) + ",";
          MA_AMT += myData[i].MA_AMT + ",";
        }
      }
    }

    a_row["DC"] = DC;
    a_row["IT_BMFLAG"] = IT_BMFLAG;
    a_row["CS_NAME"] = CS_NAME;
    a_row["MA_AMT"] = MA_AMT;
    a_row["STOCK_NAME"] = STOCK_NAME;

    events.doGetRow_dblClick(a_row);
    // if (rowData) {
    //   quModalCallbackedEvent({
    //     data: rowData,
    //     dst: "btn_COFAJ020F",
    //     oldRow: a_row,
    //   });
    //   setShow(false); //選擇後關閉視窗
    // }
  };

  return (
    <>
      <MLayout
        title={`收據查詢(COFAJ020F)`}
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
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => events.doSearch()}
                >
                  <FontAwesomeIcon icon={faSearch} />
                  <span>查詢</span>
                </button>
              </div>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1"
                }
              >
                <button className={"web-btn btn-main"} onClick={() => allchk()}>
                  <span>{CHK_NM}</span>
                </button>
              </div>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => doCopyData("0")}
                >
                  <FontAwesomeIcon icon={faPencil} />
                  <span>逐筆匯入</span>
                </button>
              </div>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => doCopyData("1")}
                >
                  <FontAwesomeIcon icon={faPencil} />
                  <span>合併匯入</span>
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
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">會計年月</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Controller
                control={searchHookForm.control}
                name="searchData.SUP_YM"
                render={({ field: { onChange, value } }) => (
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      onChange={() => GET_QL_FUND()}
                    />
                  </div>
                )}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">基金別</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-5">
              <Controller
                control={searchHookForm.control}
                name="searchData.ORGN_CODE"
                render={({ field: { onChange, value } }) => (
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.QL_ORGN_CODE}
                      disabled
                    />
                  </div>
                )}
              />
            </div>
          </div>
        </MLayout.panelGridMaster>
      </MLayout>
    </>
  );
};

export default Index;
