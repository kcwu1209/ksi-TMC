/**
 * 程式名稱：8.6.資料鎖定作業
 * 系統代號：IFAA230F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useEffect } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileExcel, faCheck } from "@fortawesome/free-solid-svg-icons";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { doQuOther, doRefreshOpData, COMMONREQUEST } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown";
import { Checkbox } from "../../Component/Checkbox";
import { isEmpty } from "../../Common/Function";
import { _doExpXLS } from "../../Layout/mylib";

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
  const progNo = "IFAA230F";

  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "AFUND_NAME",
      width: "230px",
      header: "作業單位名稱",
    },
    {
      field: "ASIGN_MSIGN",
      width: "80px",
      header: "主管鎖定",
      itemTemplate: (rawData, rowIdx) => {
        return (
          <Controller
            control={masterBatchHookForm.control}
            key={masterBatchEditRowsHook.fields[rowIdx]?.id}
            name={`editRows[${rowIdx}].ASIGN_MSIGN`}
            render={({ field: { onChange, value } }) => (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <div style={{ margin: "auto" }}>
                  <Checkbox
                    value={value}
                    checked={value === "1"}
                    onChange={() => {
                      const newValue = value === "1" ? "" : "1";
                      // 更新表单状态
                      onChange(newValue);
                      // 同步更新 rowData 确保数据一致
                      setRowData((prev) => {
                        const updated = [...prev];
                        updated[rowIdx] = {
                          ...updated[rowIdx],
                          ASIGN_MSIGN: newValue,
                        };
                        return updated;
                      });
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
      field: "ASIGN_MNAME",
      width: "120px",
      header: "主管人員姓名",
    },
    {
      field: "ASIGN_MDATE",
      width: "180px",
      header: "主管鎖定時間",
    },
    {
      field: "ASIGN_SIGN",
      width: "120px",
      header: "作業單位鎖定",
      itemTemplate: (rawData, rowIdx) => {
        return (
          <Controller
            control={masterBatchHookForm.control}
            key={masterBatchEditRowsHook.fields[rowIdx]?.id}
            name={`editRows[${rowIdx}].ASIGN_SIGN`}
            render={({ field: { onChange, value } }) => (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <div style={{ margin: "auto" }}>
                  <Checkbox
                    value={value}
                    checked={value === "1"}
                    onChange={() => {
                      // 确保 null 值不会传递给 ASIGN_SIGN
                      const newValue = value === "1" ? "" : "1";
                      // 更新表单状态
                      onChange(newValue);
                      // 同步更新 rowData 确保数据一致
                      setRowData((prev) => {
                        const updated = [...prev];
                        updated[rowIdx] = {
                          ...updated[rowIdx],
                          ASIGN_SIGN: newValue,
                        };
                        return updated;
                      });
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
      field: "ASIGN_NAME",
      width: "140px",
      header: "作業單位人員姓名",
    },
    {
      field: "ASIGN_DATE",
      width: "180px",
      header: "作業單位鎖定時間",
    },
    {
      field: "CRT_DATE",
      width: "180px",
      header: "初次鎖定時間",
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
  const [PASS_NO, setPASS_NO] = useState("");
  const [TYPE, setTYPE] = useState("");
  const [TYPE_NM, setTYPE_NM] = useState("");
  const [FLAG, setFLAG] = useState("");
  const [FLAG_NM, setFLAG_NM] = useState("");
  const [MM, setMM] = useState("");
  const [CHG, setCHG] = useState("");
  const [CHK_NM1, setCHK_NM1] = useState("");
  const [CHK_NM2, setCHK_NM2] = useState("");

  useEffect(() => {
    // 检查是否需要更新，避免无限循环
    const needsUpdate = rowData.some((row) => row.ASIGN_SIGN === null);

    if (needsUpdate) {
      // 创建新的数组，只在需要更新时进行修改
      const updatedRowData = rowData.map((row) => {
        if (row.ASIGN_SIGN === null) {
          return { ...row, ASIGN_SIGN: "未鎖定" };
        }
        return row;
      });

      // 仅当需要更新时调用 setRowData
      setRowData(updatedRowData);
    }
  }, [rowData]);

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      setYEAR(a_arg.searchData.YEAR);
      setTYPE_NM(
        a_arg.searchData.TYPE == 1
          ? "預算"
          : a_arg.searchData.TYPE == 2
          ? "收支估計"
          : a_arg.searchData.TYPE == 3
          ? "月報"
          : a_arg.searchData.TYPE == 4
          ? "半年結算"
          : "決算"
      );
      setFLAG_NM(a_arg.searchData.FLAG == 1 ? "第一期" : "第二期");
      setMM(a_arg.searchData.MM);

      //如果每個目次的ACONTTI_PRINT/ACONTTI_FLAG欄位都是1(已勾選)，則預設為全不選，否則為全選
      let checked1 = 0,
        checked2 = 0;
      for (let i = 0; i < a_arg.masterData.length; i++) {
        if (a_arg.masterData[i].ASIGN_MSIGN == "1") {
          checked1 = checked1 + 1;
        }
        if (a_arg.masterData[i].ASIGN_SIGN == "1") {
          checked2 = checked2 + 1;
        }
      }
      if (checked1 == a_arg.masterData.length) {
        setCHK_NM1("主管鎖定全不選");
      } else {
        setCHK_NM1("主管鎖定全選");
      }
      if (checked2 == a_arg.masterData.length) {
        setCHK_NM2("作業單位鎖定全不選");
      } else {
        setCHK_NM2("作業單位鎖定全選");
      }

      //抓取登入使用者
      setPASS_NO(JSON.parse(localStorage.getItem("key")).userId);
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
      setYEAR(searchData.YEAR);
      setTYPE_NM(
        searchData.TYPE == 1
          ? "預算"
          : searchData.TYPE == 2
          ? "收支估計"
          : searchData.TYPE == 3
          ? "月報"
          : searchData.TYPE == 4
          ? "半年結算"
          : "決算"
      );
      setFLAG_NM(searchData.FLAG == 1 ? "第一期" : "第二期");
      setMM(searchData.MM);

      if (a_arg.masterData.length === 0) {
        swal.fire({
          title: "輸入範圍內查不到相符合資料，請查明後繼續",
          text: "",
          icon: "",
        });
      } else {
        //如果每個目次的ACONTTI_PRINT/ACONTTI_FLAG欄位都是1(已勾選)，則預設為全不選，否則為全選
        let checked1 = 0,
          checked2 = 0;
        for (let i = 0; i < a_arg.masterData.length; i++) {
          if (a_arg.masterData[i].ASIGN_MSIGN == "1") {
            checked1 = checked1 + 1;
          }
          if (a_arg.masterData[i].ASIGN_SIGN == "1") {
            checked2 = checked2 + 1;
          }
        }
        if (checked1 == a_arg.masterData.length) {
          setCHK_NM1("主管鎖定全不選");
        } else {
          setCHK_NM1("主管鎖定全選");
        }
        if (checked2 == a_arg.masterData.length) {
          setCHK_NM2("作業單位鎖定全不選");
        } else {
          setCHK_NM2("作業單位鎖定全選");
        }
      }
    },
    searched_error: () => {
      swal.fire({
        title: "searched_error",
        text: "",
        icon: "warning",
      });
    },
    posting: () => {},
    //禁用雙點擊事件
    editing: (a_arg) => {
      a_arg.cancel = true;
    },
  };

  //批次存檔
  const SAVE = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "SAVE"; //指定那一個查詢
    let fund = "";
    let msign = "",
      mname = "",
      mdatime = "",
      sign = "",
      name = "",
      datime = "",
      crt_no = "",
      crt_date = "",
      crt_ip = "";
    for (let i = 0; i < rowData.length; i++) {
      fund =
        fund +
        (!isEmpty(rowData[i].AFUND_FUND)
          ? rowData[i].AFUND_FUND + ","
          : "" + ",");
      msign =
        msign +
        (!isEmpty(rowData[i].ASIGN_MSIGN)
          ? rowData[i].ASIGN_MSIGN + ","
          : "" + ",");
      mname =
        mname +
        (!isEmpty(rowData[i].ASIGN_MNAME)
          ? rowData[i].ASIGN_MNAME + ","
          : "" + ",");
      mdatime =
        mdatime +
        (!isEmpty(rowData[i].ASIGN_MDATE)
          ? rowData[i].ASIGN_MDATE + ","
          : "" + ",");
      sign =
        sign +
        (!isEmpty(rowData[i].ASIGN_SIGN)
          ? rowData[i].ASIGN_SIGN + ","
          : "" + ",");
      name =
        name +
        (!isEmpty(rowData[i].ASIGN_NAME)
          ? rowData[i].ASIGN_NAME + ","
          : "" + ",");
      datime =
        datime +
        (!isEmpty(rowData[i].ASIGN_DATE)
          ? rowData[i].ASIGN_DATE + ","
          : "" + ",");

      crt_no =
        crt_no +
        (!isEmpty(rowData[i].CRT_NO) ? rowData[i].CRT_NO + "," : "" + ",");
      crt_date =
        crt_date +
        (!isEmpty(rowData[i].CRT_DATE) ? rowData[i].CRT_DATE + "," : "" + ",");
      crt_ip =
        crt_ip +
        (!isEmpty(rowData[i].CRT_IP) ? rowData[i].CRT_IP + "," : "" + ",");
    }
    l_delta.oldRow.YEAR = searchData.YEAR;
    l_delta.oldRow.TYPE = searchData.TYPE;
    l_delta.oldRow.FLAG = searchData.TYPE == 2 ? searchData.FLAG : "";
    l_delta.oldRow.YYMM =
      searchData.TYPE == 3 ? searchData.YEAR + searchData.MM : "";
    l_delta.oldRow["FUND"] = fund;
    l_delta.oldRow["MSIGN"] = msign;
    l_delta.oldRow["MNAME"] = mname;
    l_delta.oldRow["MDATIME"] = mdatime;
    l_delta.oldRow["SIGN"] = sign;
    l_delta.oldRow["NAME"] = name;
    l_delta.oldRow["DATIME"] = datime;
    l_delta.oldRow["CRT_NO"] = crt_no;
    l_delta.oldRow["CRT_DATE"] = crt_date;
    l_delta.oldRow["CRT_IP"] = crt_ip;

    doQuOther(progNo, l_delta).then((a_result) => {
      //$scope.doSearch();
      if (a_result.MSG == "批次存檔失敗!") {
        swal.fire(a_result.MSG + "<br/>" + a_result.ERROR, "", "error");
      } else {
        swal.fire("存檔成功!", "", "success");
      }
    });
  };

  //一位數自動補0
  const pad = (v) => {
    return v < 10 ? "0" + v : v;
  };

  //取得現在時間
  const getDateString = (d) => {
    //取得現在時間 YYYYMMDDhhmmss
    let year = d.getFullYear().toString();
    let month = pad(d.getMonth() + 1).toString();
    let day = pad(d.getDate());
    let hour = pad(d.getHours());
    let min = pad(d.getMinutes());
    let sec = pad(d.getSeconds());
    let dateTime = year + month + day + hour + min + sec;

    //將YYYYMMDDhhmmss轉換成民國格式 109/07/15 14:20:15
    if (dateTime.length > 11) {
      return (
        Number(dateTime.substring(0, 4)) -
        1911 +
        "/" +
        dateTime.substring(4, 6) +
        "/" +
        dateTime.substring(6, 8) +
        " " +
        dateTime.substring(8, 10) +
        ":" +
        dateTime.substring(10, 12) +
        ":" +
        dateTime.substring(12, 14)
      );
    }
    return "";
  };

  //全選按鈕/全不選按鈕
  const ALLCHK = (A) => {
    let Errmsg = "";
    if (rowData.length == 0) {
      Errmsg += "請先查詢資料後，再執行！<br/>";
    }
    if (Errmsg != "") {
      swal.fire(Errmsg, "", "error");
    } else {
      let time = getDateString(new Date());

      if (A === 1) {
        //主管鎖定
        if (CHK_NM1 === "主管鎖定全選") {
          setCHK_NM1("主管鎖定全不選");
          const updatedData = rowData.map((row) => ({
            ...row,
            ASIGN_MSIGN: "1",
            ASIGN_MNAME: PASS_NO,
            ASIGN_MDATE: time,
          }));
          setRowData(updatedData);
        } else {
          setCHK_NM1("主管鎖定全選");
          const updatedData = rowData.map((row) => ({
            ...row,
            ASIGN_MSIGN: "0",
            ASIGN_MNAME: PASS_NO,
            ASIGN_MDATE: time,
          }));
          setRowData(updatedData);
        }
      } else if (A === 2) {
        //單位鎖定
        if (CHK_NM2 === "作業單位鎖定全選") {
          setCHK_NM2("作業單位鎖定全不選");
          const updatedData = rowData.map((row) => ({
            ...row,
            ASIGN_SIGN: "1",
            ASIGN_NAME: PASS_NO,
            ASIGN_DATE: time,
          }));
          setRowData(updatedData);
        } else {
          setCHK_NM2("作業單位鎖定全選");
          const updatedData = rowData.map((row) => ({
            ...row,
            ASIGN_SIGN: "0",
            ASIGN_NAME: PASS_NO,
            ASIGN_DATE: time,
          }));
          setRowData(updatedData);
        }
      }
    }
  };

  const V_CHG = () => {
    setTYPE(searchHookForm.getValues("searchData.TYPE"));
  };
  //監聽資料(顯示明細資料)
  useEffect(() => {
    masterBatchHookForm.reset({
      editRows: rowData,
    });
  }, [rowData]);

  const printPreview = () => {
    const searchData = searchHookForm.getValues("searchData");
    _doExpXLS(
      searchData,
      COMMONREQUEST(progNo),
      "PREVIEW",
      events.printing,
      events.printingError
    );
  };

  return (
    <>
      <MLayout
        title={`9.1.23.資料鎖定作業(IFAA230F)`}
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
        dataTableScrollHeight="580px"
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
                  onClick={() => SAVE()}
                  disabled={rowData.length === 0}
                >
                  <FontAwesomeIcon icon={faCheck}></FontAwesomeIcon>

                  <span>存檔</span>
                </button>
              </div>
              <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1">
                <button
                  className={"web-btn btn-main"}
                  style={{ marginRight: "16px" }}
                  onClick={() => ALLCHK(1)}
                  disabled={rowData.length === 0}
                >
                  <span>{CHK_NM1}</span>
                </button>
              </div>
              <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1">
                <button
                  className={"web-btn btn-main "}
                  onClick={() => ALLCHK(2)}
                  disabled={rowData.length === 0}
                >
                  <span>{CHK_NM2}</span>
                </button>
              </div>
              {/* <div className="btn-section col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                <button
                  className={"web-btn btn-main "}
                  onClick={() => printPreview()}
                >
                  <FontAwesomeIcon icon={faFileExcel}></FontAwesomeIcon>
                  <span>匯出Excel</span>
                </button>
              </div> */}
            </>
          }
        </MLayout.rightNavBtn>

        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MLayout.panelGridMaster>
          <>
            <div className="grid grid-cols-12">
              <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title py-1">
                <label className="control-label">會計年度</label>
              </div>
              <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 py-1">
                <Input
                  value={YEAR}
                  setValue={setYEAR}
                  type="text"
                  disabled={true}
                />
              </div>
              <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 control-title py-1">
                <label className="control-label">種類</label>
              </div>
              <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-2 py-1">
                <Input
                  value={TYPE_NM}
                  setValue={setTYPE_NM}
                  type="text"
                  disabled={true}
                />
              </div>
              {TYPE == "2" && (
                <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 control-title py-1">
                  <label className="control-label">期別</label>
                </div>
              )}
              {TYPE == "2" && (
                <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-1 py-1">
                  <Input
                    value={FLAG_NM}
                    setValue={setFLAG_NM}
                    type="text"
                    disabled={true}
                  />
                </div>
              )}
              {TYPE == "3" && (
                <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 control-title py-1">
                  <label className="control-label">月份</label>
                </div>
              )}
              {TYPE == "3" && (
                <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-1 py-1">
                  <Input
                    value={MM}
                    setValue={setMM}
                    type="text"
                    disabled={true}
                  />
                </div>
              )}
            </div>
          </>
        </MLayout.panelGridMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>會計年度</label>
                  </div>
                  <div className=" col-span-2 sm:col-span-1 md:col-span-2 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_YEAR}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.TYPE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4  control-title pr-4">
                    <label className={`control-label `}>種類</label>
                  </div>
                  <div className=" col-span-7 sm:col-span-5 md:col-span-7 lg:col-span-7 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_TYPE}
                      onChange={() => V_CHG()}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          {TYPE == "2" && (
            <div className=" w-[200px] md:w-[500px]">
              <Controller
                control={searchHookForm.control}
                name="searchData.FLAG"
                render={({ field: { onChange, value } }) => (
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4  control-title pr-4">
                      <label className={`control-label `}>期別</label>
                    </div>
                    <div className=" col-span-7 sm:col-span-5 md:col-span-7 lg:col-span-7 xl:col-span-4">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_FLAG}
                      />
                    </div>
                  </div>
                )}
              />
            </div>
          )}
          {TYPE == "3" && (
            <div className=" w-[200px] md:w-[500px]">
              <Controller
                control={searchHookForm.control}
                name="searchData.MM"
                render={({ field: { onChange, value } }) => (
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4  control-title pr-4">
                      <label className={`control-label `}>月份</label>
                    </div>
                    <div className=" col-span-7 sm:col-span-5 md:col-span-7 lg:col-span-7 xl:col-span-4">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_MM}
                      />
                    </div>
                  </div>
                )}
              />
            </div>
          )}
        </MLayout.panelSearch>
      </MLayout>
    </>
  );
};

export default Index;
