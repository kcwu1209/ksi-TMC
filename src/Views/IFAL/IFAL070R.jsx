/**
 * 程式名稱：固定資產移轉明細表
 * 系統代號：IFAL070R
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */

import DropDown from "../../Component/DropDown";
import RLayout from "../../Layout/R_Layout";
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuOther } from "../../Common/Const";
import { Checkbox } from "../../Component/Checkbox";
import Input from "../../Component/Input";
import { DatePicker } from "../../Component/Calendar";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { KsiEnum } from "../../Common/Config";
import swal from "../../Common/SweetAlert";
import { isEmpty } from "lodash-es";

//按鈕種類:12:匯出、13:匯出Ods、15:預覽、另存Pdf
const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAL070R";

  // (選) 目前opData 傳入RLayout setOpData props
  const [opData, setOpData] = useState({});
  //(必要) hookform
  const masterHookForm = useForm();
  const searchData = masterHookForm.watch("searchData", {}); // R檔案好像都是masterHookForm

  // 監聽 searchData.YEAR 變化
  useEffect(() => {
    if (searchData.YEAR) {
      GET_QL_FUND();
    }
  }, [searchData.YEAR]);

  // (選) 廣播事件
  const events = {
    inited: (a_arg) => {
      console.log(searchData);
    },
    expXLSing: (a_arg) => {
      let Errmsg = "";
      let ls_kind = JSON.parse(localStorage.getItem("key"))?.dateType;
      let mm;
      if (ls_kind == "tw"){
        if ( searchData.SDATE.length != 5 && searchData.SDATE.length != 0 )  {
          Errmsg += "[移轉年月]輸入資料長度不正確 !<br>";
        }
        if (searchData.SYYMM.length != 5 && searchData.SYYMM.length != 0) {
          Errmsg += "[取得年月]輸入資料長度不正確 !<br>";
        }
      }
      if (ls_kind == "ad"){
        if (searchData.SDATE.length != 6 && searchData.SDATE.length != 0) {
          Errmsg += "[移轉年月]輸入資料長度不正確 !<br>";
        }
        if (searchData.SYYMM.length != 6 && searchData.SYYMM.length != 0) {
          Errmsg += "[取得年月]輸入資料長度不正確 !<br>";
        }
      }
      

      if (searchData.SDATE.length == 5) {
        mm = searchData.SDATE.substring(3, 5);
        if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
          Errmsg += "[移轉年月]的月資料不正確 !<br>";
        }
      }
      if (searchData.SDATE.length == 6) {
        mm = searchData.SDATE.substring(4, 6);
        if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
          Errmsg += "[移轉年月]的月資料不正確 !<br>";
        }
      }
      if (searchData.SYYMM.length == 5) {
          mm = searchData.SYYMM.substring(3, 5);
        if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
          Errmsg += "[取得年月]的月資料不正確 !<br>";
        }
      }
      if (searchData.SYYMM.length == 6) {
         mm = searchData.SYYMM.substring(4, 6);
        if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
          Errmsg += "[取得年月]的月資料不正確 !<br>";
        }
      }
      if (!isEmpty(searchData.SDATE) &&  !isEmpty(searchData.SYYMM) && searchData.SDATE < searchData.SYYMM) {
        Errmsg += "移轉年月不可小於取得年月 !<br>";
      }

      if (Errmsg != "") {
        a_arg.message = Errmsg;
        a_arg.cancel = true;
      }
    },
    expXLSingError: () => {},
    printing: (a_arg) => {
      let Errmsg = "";
      let ls_kind = JSON.parse(localStorage.getItem("key"))?.dateType;
      let mm;
      if (ls_kind == "tw"){
        if ( searchData.SDATE.length != 5 && searchData.SDATE.length != 0 )  {
          Errmsg += "[移轉年月]輸入資料長度不正確 !<br>";
        }
        if (searchData.SYYMM.length != 5 && searchData.SYYMM.length != 0) {
          Errmsg += "[取得年月]輸入資料長度不正確 !<br>";
        }
      }
      if (ls_kind == "ad"){
        if (searchData.SDATE.length != 6 && searchData.SDATE.length != 0) {
          Errmsg += "[移轉年月]輸入資料長度不正確 !<br>";
        }
        if (searchData.SYYMM.length != 6 && searchData.SYYMM.length != 0) {
          Errmsg += "[取得年月]輸入資料長度不正確 !<br>";
        }
      }
      

      if (searchData.SDATE.length == 5) {
        mm = searchData.SDATE.substring(3, 5);
        if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
          Errmsg += "[移轉年月]的月資料不正確 !<br>";
        }
      }
      if (searchData.SDATE.length == 6) {
        mm = searchData.SDATE.substring(4, 6);
        if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
          Errmsg += "[移轉年月]的月資料不正確 !<br>";
        }
      }
      if (searchData.SYYMM.length == 5) {
          mm = searchData.SYYMM.substring(3, 5);
        if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
          Errmsg += "[取得年月]的月資料不正確 !<br>";
        }
      }
      if (searchData.SYYMM.length == 6) {
         mm = searchData.SYYMM.substring(4, 6);
        if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
          Errmsg += "[取得年月]的月資料不正確 !<br>";
        }
      }
      if (!isEmpty(searchData.SDATE) &&  !isEmpty(searchData.SYYMM) && searchData.SDATE < searchData.SYYMM) {
        Errmsg += "移轉年月不可小於取得年月 !<br>";
      }

      if (Errmsg != "") {
        a_arg.message = Errmsg;
        a_arg.cancel = true;
      }
    },
  };

  //年度→基金別下拉(查詢)
  const GET_QL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["YEAR"] = searchData.YEAR;
    doQuOther(progNo, l_delta)
      .then((result) => {
        setOpData((prevData) => {
          const newData = {
            ...prevData,
            QL_FUND: result.GET_FUND,
          };
          return newData;
        });

        //判斷下拉是否有資料、原選取值是否還可選
        if (opData.QL_FUND != "" && opData.QL_FUND != null) {
          //預設帶入第一筆
          masterHookForm.setValue("searchData.FUND", opData.QL_FUND[0].KEY);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };
  //取得原保管部門 單位→原保管部門下拉(編輯)
  const GET_QL_OPTDEPT = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_QL_OPTDEPT";
    l_delta.oldRow["FUND"] = searchData.FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_OPTDEPT: result.QL_OPTDEPT,
        };
        return newData;
      });

      //masterHookForm.setValue("searchData.SYYMM", "");
      //masterHookForm.setValue("searchData.EYYMM", "");
      masterHookForm.setValue("searchData.OPTDEPT", "");
      masterHookForm.setValue("searchData.NPTDEPT", "");
      masterHookForm.setValue("searchData.OPTNO", "");
      masterHookForm.setValue("searchData.NPTNO", "");
      masterHookForm.setValue("searchData.OSPLC", "");
      masterHookForm.setValue("searchData.NSPLC", "");
      masterHookForm.setValue("searchData.KIND", "");
      masterHookForm.setValue("searchData.NO", "");

      //判斷下拉是否有資料
      if (opData.QL_OPTDEPT != "" && opData.QL_OPTDEPT != null) {
        //masterHookForm.setValue("searchData.PTDEPT", opData.QL_PTDEPT[0].KEY);
      }
    });
  };
  //取得新保管部門 單位→新保管部門下拉(編輯)
  const GET_QL_NPTDEPT = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_QL_NPTDEPT";
    l_delta.oldRow["FUND"] = searchData.FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_NPTDEPT: result.QL_NPTDEPT,
        };
        return newData;
      });

      //masterHookForm.setValue("searchData.SYYMM", "");
      //masterHookForm.setValue("searchData.EYYMM", "");
      masterHookForm.setValue("searchData.OPTDEPT", "");
      masterHookForm.setValue("searchData.NPTDEPT", "");
      masterHookForm.setValue("searchData.OPTNO", "");
      masterHookForm.setValue("searchData.NPTNO", "");
      masterHookForm.setValue("searchData.OSPLC", "");
      masterHookForm.setValue("searchData.NSPLC", "");
      masterHookForm.setValue("searchData.KIND", "");
      masterHookForm.setValue("searchData.NO", "");

      //判斷下拉是否有資料
      if (opData.QL_NPTDEPT != "" && opData.QL_NPTDEPT != null) {
        //masterHookForm.setValue("searchData.PTDEPT", opData.QL_PTDEPT[0].KEY);
      }
    });
  };

  //取得原存放位置 單位→原存放位置下拉(編輯)
  const GET_QL_OSPLC = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_QL_OSPLC";
    l_delta.oldRow["FUND"] = searchData.FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_OSPLC: result.QL_OSPLC,
        };
        return newData;
      });
      //判斷下拉是否有資料
      if (opData.QL_OSPLC != "" && opData.QL_OSPLC != null) {
        masterHookForm.setValue("searchData.OSPLC", opData.QL_OSPLC[0].KEY);
      }
    });
  };
  //取得新存放位置 單位→新存放位置下拉(編輯)
  const GET_QL_NSPLC = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_QL_NSPLC";
    l_delta.oldRow["FUND"] = searchData.FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_NSPLC: result.QL_NSPLC,
        };
        return newData;
      });
      //判斷下拉是否有資料
      if (opData.QL_NSPLC != "" && opData.QL_NSPLC != null) {
        masterHookForm.setValue("searchData.NSPLC", opData.QL_NSPLC[0].KEY);
      }
    });
  };


  //取得原保管人員 單位、原保管單位→原保管人員下拉(編輯)
  const GET_QL_OPTNO = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_QL_OPTNO";
    searchData.OPTDEPT = isEmpty(searchData.OPTDEPT) ? "" : searchData.OPTDEPT;
    l_delta.oldRow["FUND"] = searchData.FUND;
    l_delta.oldRow["DEPT"] = searchData.OPTDEPT;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_OPTNO: result.QL_OPTNO,
        };
        return newData;
      });
      //判斷下拉是否有資料
      if (opData.QL_OPTNO != "" && opData.QL_OPTNO != null) {
        masterHookForm.setValue("searchData.OPTNO", opData.QL_OPTNO[0].KEY);
      }
    });
  };
  //取得新保管人員 單位、新保管單位→新保管人員下拉(編輯)
  const GET_QL_NPTNO = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_QL_NPTNO";
    searchData.NPTDEPT = isEmpty(searchData.NPTDEPT) ? "" : searchData.NPTDEPT;
    l_delta.oldRow["FUND"] = searchData.FUND;
    l_delta.oldRow["DEPT"] = searchData.NPTDEPT;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_NPTNO: result.QL_NPTNO,
        };
        return newData;
      });
      //判斷下拉是否有資料
      if (opData.QL_NPTNO != "" && opData.QL_NPTNO != null) {
        masterHookForm.setValue("searchData.NPTNO", opData.QL_NPTNO[0].KEY);
      }
    });
  };

  //取得資產類別 單位→資產類別下拉(編輯)
  const GET_QL_KIND = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_QL_KIND";
    l_delta.oldRow["FUND"] = searchData.FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_KIND: result.QL_KIND,
        };
        return newData;
      });
      //判斷下拉是否有資料
      if (opData.QL_KIND != "" && opData.QL_KIND != null) {
        masterHookForm.setValue("searchData.KIND", opData.QL_KIND[0].KEY);
      }
    });
  };

  //取得資產編號 單位→資產編號下拉(編輯)
  const GET_QL_NO = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_QL_NO";
    l_delta.oldRow["FUND"] = searchData.FUND;
    l_delta.oldRow["OPTDEPT"] = searchData.OPTDEPT;
    l_delta.oldRow["NPTDEPT"] = searchData.NPTDEPT;
    l_delta.oldRow["OPTNO"] = searchData.OPTNO;
    l_delta.oldRow["NPTNO"] = searchData.NPTNO;
    l_delta.oldRow["OSPLC"] = searchData.OSPLC;
    l_delta.oldRow["NSPLC"] = searchData.NSPLC;
    l_delta.oldRow["KIND"] = searchData.KIND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_NO: result.QL_NO,
        };
        return newData;
      });

      //判斷下拉是否有資料
      if (opData.QL_NO != "" && opData.QL_NO != null) {
        //masterHookForm.setValue("searchData.NO", opData.QL_NO[0].KEY);
      }
    });
  };

  return (
    <RLayout
      title="固定資產移轉明細表(IFAL070R)"
      progNo={progNo}
      masterHookForm={masterHookForm}
      events={events}
      setOpData={setOpData}
      btnTypes={[12, 13, 15]}
    >
      <RLayout.panelMaster>
        <form name="searchForm" role="form" className="form-horizontal">
          {/* <div className="grid grid-cols-12 mb-1 pt-5">
            <Controller
              control={masterHookForm.control}
              name="searchData.YEAR"
              rules={{
                required: { value: true, message: "【年度】不可空白!" },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label `}>年度</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-3 lg:col-span-2 xl:col-span-1">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => GET_QL_FUND()}
                      data={opData.QL_YEAR ?? []}
                      dateType="year"
                    />
                  </div>
                </>
              )}
            />
          </div> */}
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.FUND"
              rules={{
                required: { value: true, message: "【單位】不可空白!" },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label required-label`}>單位</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_FUND ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.SDATE"
              rules={{
                required: { value: true, message: "【移轉年月】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">移轉年月</label>
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      type="text"
                      setValue={onChange}
                      numberFormat="pInteger"
                      placeholder="移轉年月"
                      dateType="yearmonth"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.SYYMM"
              rules={{
                required: { value: true, message: "【取得年月】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">取得年月</label>
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      type="text"
                      setValue={onChange}
                      numberFormat="pInteger"
                      placeholder="取得年月"
                      dateType="yearmonth"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.OPTDEPT"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label`}>原保管部門</label>
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_QL_OPTNO()}   
                      data={opData.QL_OPTDEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.NPTDEPT"
              render={({ field: { onChange, value } }) => (
                <>
                  <div
                    className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-1 control-title"
                    style={{ textAlign: "center" }}
                  >
                    <label className="control-label">新保管部門</label>
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_QL_NPTNO()}
                      data={opData.QL_NPTDEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1 ">
            <Controller
              control={masterHookForm.control}
              name="searchData.OPTNO"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label `}>原保管人員</label>
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_OPTNO ?? []}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.NPTNO"
              render={({ field: { onChange, value } }) => (
                <>
                  <div
                    className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-1 control-title"
                    style={{ textAlign: "center" }}
                  >
                    <label className="control-label">新保管人員</label>
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_NPTNO ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.OSPLC"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label `}>原存放地點</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={430}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.NSPLC"
              render={({ field: { onChange, value } }) => (
                <>
                  <div
                    className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-1 control-title"
                    style={{ textAlign: "center" }}
                  >
                    <label className="control-label">新存放地點</label>
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-3">
                  <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={40}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/* <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.TEL"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label `}>分機</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={30}
                      />
                  </div>
                </>
              )}
            />
          </div> */}
          <div className="grid grid-cols-12 mb-1 pb-5 ">
            <Controller
              control={masterHookForm.control}
              name="searchData.KIND"
              rules={{
                required: {
                  value: true,
                },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label `}>資產類別</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_KIND ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {/* <div className="grid grid-cols-12 mb-1 pb-5 ">
            <Controller
              control={masterHookForm.control}
              name="searchData.NO"
              rules={{
                required: {
                  value: true,
                },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label `}>資產編號</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_NO ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div> */}
          {/* <div className="grid grid-cols-12 mb-1 pb-5">
            <Controller
              control={masterHookForm.control}
              name="searchData.STARTPAGE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label `}>起始頁次</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-3 lg:col-span-2 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      placeholder="起始頁次"
                    />
                  </div>
                </>
              )}
            />
          </div> */}
        </form>
      </RLayout.panelMaster>
    </RLayout>
  );
};

export default Index;
