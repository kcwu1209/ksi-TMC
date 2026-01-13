/**
 * 程式名稱：資產目錄(帳簿)
 * 系統代號：IFAL100R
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
import { parseDateString, getDateValidation } from "../../Common/Function";

//按鈕種類:12:匯出、13:匯出Ods、15:預覽、另存Pdf

const Index = () => {
  //「種類」下拉內容
  // const items1 = [];
  // items1.push({
  //   DESC: "1.借出",
  //   KEY: "1",
  //   icon: null,
  // });
  // items1.push({
  //   DESC: "2.借入",
  //   KEY: "2",
  //   icon: null,
  // });

  //(必要)程式代碼
  const progNo = "IFAL100R";

  // (選) 目前opData 傳入RLayout setOpData props
  const [opData, setOpData] = useState({});
  
  //(必要) hookform
  //const serachHookForm = useForm();
  //const searchData = searchHookForm.watch("searchData", {}); // R檔案好像都是masterHookForm
  const masterHookForm = useForm();
  const searchData = masterHookForm.watch("searchData", {}); // R檔案好像都是masterHookForm
 
  // (選) 廣播事件
  const events = {
    inited: () => {},
    expXLSing: (a_arg) => {
      let Errmsg = "";
      let ls_kind = JSON.parse(localStorage.getItem("key"))?.dateType;
      if (ls_kind == "tw" && searchData.YYMM.length != 5) {
        Errmsg += "[年月]輸入資料長度不正確 !<br>";
      }
      else 
      {
        if(ls_kind == "tw" && searchData.YYMM.length == 5) {
          let mm = searchData.YYMM.substring(3, 5);
          if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
            Errmsg += "[年月]的月資料不正確 !<br>";
          }        
        } 
      }
      if (ls_kind == "ad" && searchData.YYMM.length != 6) {
        Errmsg += "[年月]輸入資料長度不正確 !<br>";
      }
      else 
      {
        if(ls_kind == "ad" && searchData.YYMM.length == 6) {
          let mm = searchData.YYMM.substring(4, 6);
          if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
            Errmsg += "[年月]的月資料不正確 !<br>";
          }        
        } 
      }
      // if (searchData.YYMM.length != 0 && searchData.YYMM.length != 5 && searchData.YYMM.length != 6 ) {
      //   Errmsg += "[年月]輸入資料長度不正確 !<br>";
      // }
      // if (searchData.YYMM.length == 5) {
      //   let mm = searchData.YYMM.substring(3, 5);
      //   if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
      //     Errmsg += "[年月]的月資料不正確 !<br>";
      //   }
      // }
      // if (searchData.YYMM.length == 6) {
      //   let mm = searchData.YYMM.substring(4, 6);
      //   if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
      //     Errmsg += "[年月]的月資料不正確 !<br>";
      //   }
      // }      
      // masterHookForm.setValue(
      //   "searchData.YYMM",
      //   parseDateString(searchData.YYMM, "year")
      // );
      // if (searchData.EYYMM < searchData.SYYMM) {
      //   Errmsg += "日期(迄)不可小於日期(起) !";
      // }

      if (Errmsg != "") {
        a_arg.message = Errmsg;
        a_arg.cancel = true;
      }
    },
    printing: (a_arg) => {
      let Errmsg = "";
      let ls_kind = JSON.parse(localStorage.getItem("key"))?.dateType;
      if (ls_kind == "tw" && searchData.YYMM.length != 5) {
        Errmsg += "[年月]輸入資料長度不正確 !<br>";
      }
      else 
      {
        if(ls_kind == "tw" && searchData.YYMM.length == 5) {
          let mm = searchData.YYMM.substring(3, 5);
          if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
            Errmsg += "[年月]的月資料不正確 !<br>";
          }        
        } 
      }
      if (ls_kind == "ad" && searchData.YYMM.length != 6) {
        Errmsg += "[年月]輸入資料長度不正確 !<br>";
      }
      else 
      {
        if(ls_kind == "ad" && searchData.YYMM.length == 6) {
          let mm = searchData.YYMM.substring(4, 6);
          if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
            Errmsg += "[年月]的月資料不正確 !<br>";
          }        
        } 
      }
      // if (searchData.YYMM.length != 0 && searchData.YYMM.length != 5 && searchData.YYMM.length != 6 ) {
      //   Errmsg += "[年月]輸入資料長度不正確 !<br>";
      // }      
      // if (searchData.YYMM.length == 5) {
      //   let mm = searchData.YYMM.substring(3, 5);
      //   if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
      //     Errmsg += "[年月]的月資料不正確 !<br>";
      //   }
      // }
      // if (searchData.YYMM.length == 6) {
      //   let mm = searchData.YYMM.substring(4, 6);
      //   if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
      //     Errmsg += "[年月]的月資料不正確 !<br>";
      //   }
      // }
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
    l_delta.oldRow["YEAR"] = searchData.YYMM;
    doQuOther(progNo, l_delta)
      .then((response) => {
        const updatedOpData = { ...opData, QL_FUND: response.GET_FUND };
        setOpData(updatedOpData);

        //判斷下拉是否有資料、原選取值是否還可選
        if (
          updatedOpData.QL_FUND.length > 0 &&
          !updatedOpData.QL_FUND.some((item) => item.KEY === searchData.FUND)
        ) {
          //預設帶入第一筆
          masterHookForm.setValue(
            "searchData.FUND",
            updatedOpData.QL_FUND[0].KEY
          );
          GET_QL_KIND();
          GET_QL_PTDEPT();
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };
//年度→基金別下拉(查詢)
const GET_QL_CMP = () => {
  let l_delta = newDeltaQuOther();
  l_delta.name = "GET_CMP";
  l_delta.oldRow["YEAR"] = parseDateString(searchData.YYMM, "year");
  doQuOther(progNo, l_delta)
    .then((result) => {
      opData.QL_DVCHM_CMP = result.GET_CMP;
      //判斷下拉是否有資料、原選取值是否還可選
      
    })
    .catch((error) => {
      console.log(error);
    });
};
  //取得保管部門 單位→保管部門下拉(編輯)
  // const GET_QL_PTDEPT = function () {
  //   let l_delta = newDeltaQuOther();
  //   l_delta.name = "GET_QL_PTDEPT";
  //   l_delta.oldRow["YEAR"] = searchData.YYMM
  //   l_delta.oldRow["FUND"] = searchData.FUND;

  //   doQuOther(progNo, l_delta).then((result) => {
  //     setOpData((prevData) => {
  //       const newData = {
  //         ...prevData,
  //         QL_PTDEPT: result.QL_PTDEPT,
  //       };

  //       return newData;
  //     });

  //     masterHookForm.setValue("searchData.YYMM", "");
  //     //masterHookForm.setValue("searchData.EYYMM", "");
  //     //masterHookForm.setValue("searchData.PTDEPT", "");
  //     //masterHookForm.setValue("searchData.PTNO", "");
  //     //masterHookForm.setValue("searchData.SPLC", "");
  //     //masterHookForm.setValue("searchData.KIND", "");
  //     //masterHookForm.setValue("searchData.NO", "");

  //     //判斷下拉是否有資料
  //     if (opData.QL_PTDEPT != "" && opData.QL_PTDEPT != null) {
  //       //masterHookForm.setValue("searchData.PTDEPT", opData.QL_PTDEPT[0].KEY);
  //     }
  //   });
  // };
  //取得存放位置 單位→存放位置下拉(編輯)
  // const GET_QL_SPLC = function () {
  //   let l_delta = newDeltaQuOther();
  //   l_delta.name = "GET_QL_SPLC";
  //   l_delta.oldRow["FUND"] = searchData.FUND;

  //   doQuOther(progNo, l_delta).then((result) => {
  //     setOpData((prevData) => {
  //       const newData = {
  //         ...prevData,
  //         QL_SPLC: result.QL_SPLC,
  //       };

  //       return newData;
  //     });
  //     //判斷下拉是否有資料
  //     if (opData.QL_SPLC != "" && opData.QL_SPLC != null) {
  //       masterHookForm.setValue("searchData.SPLC", opData.QL_SPLC[0].KEY);
  //     }
  //   });
  // };

  //取得保管人員 單位、保管單位→保管人員下拉(編輯)
  // const GET_QL_PTNO = function () {
  //   let l_delta = newDeltaQuOther();
  //   l_delta.name = "GET_QL_PTNO";
  //   l_delta.oldRow["FUND"] = searchData.FUND;
  //   l_delta.oldRow["DEPT"] = searchData.PTDEPT;

  //   doQuOther(progNo, l_delta).then((result) => {
  //     setOpData((prevData) => {
  //       const newData = {
  //         ...prevData,
  //         QL_PTNO: result.QL_PTNO,
  //       };

  //       return newData;
  //     });
  //     //判斷下拉是否有資料
  //     if (opData.QL_PTNO != "" && opData.QL_PTNO != null) {
  //       masterHookForm.setValue("searchData.PTNO", opData.QL_PTNO[0].KEY);
  //     }
  //   });
  // };

  //取得資產類別 單位→資產類別下拉(編輯)
  // const GET_QL_KIND = function () {
  //   let l_delta = newDeltaQuOther();
  //   l_delta.name = "GET_QL_KIND";
  //   l_delta.oldRow["YEAR"] = searchData.YYMM;
  //   l_delta.oldRow["FUND"] = searchData.FUND;

  //   doQuOther(progNo, l_delta).then((result) => {
  //     setOpData((prevData) => {
  //       const newData = {
  //         ...prevData,
  //         QL_KIND: result.QL_KIND,
  //       };

  //       return newData;
  //     });
  //     //判斷下拉是否有資料
  //     if (opData.QL_KIND != "" && opData.QL_KIND != null) {
  //       masterHookForm.setValue("searchData.KIND", opData.QL_KIND[0].KEY);
  //     }
  //   });
  // };

  //取得存放位置 單位→資產編號下拉(編輯)
  // const GET_QL_NO = function () {
  //   let l_delta = newDeltaQuOther();
  //   l_delta.name = "GET_QL_NO";
  //   l_delta.oldRow["FUND"] = searchData.FUND;
  //   l_delta.oldRow["PTDEPT"] = searchData.PTDEPT;
  //   l_delta.oldRow["PTNO"] = searchData.PTNO;
  //   l_delta.oldRow["SPLC"] = searchData.SPLC;
  //   l_delta.oldRow["KIND"] = searchData.KIND;

  //   doQuOther(progNo, l_delta).then((result) => {
  //     setOpData((prevData) => {
  //       const newData = {
  //         ...prevData,
  //         QL_NO: result.QL_NO,
  //       };

  //       return newData;
  //     });

  //     //判斷下拉是否有資料
  //     if (opData.QL_NO != "" && opData.QL_NO != null) {
  //       //masterHookForm.setValue("searchData.NO", opData.QL_NO[0].KEY);
  //     }
  //   });
  // };

  return (
    <RLayout
      title="資產目錄(帳簿)(IFAL100R)"
      progNo={progNo}
      masterHookForm={masterHookForm}
      //searchHookForm={searchHookForm}
      events={events}
      setOpData={setOpData}
      btnTypes={[12, 13, 15]}
    >
      <RLayout.panelMaster>
        <form name="searchForm" role="form" className="form-horizontal">
          
          <div className="grid grid-cols-12 mb-1 pt-5">
            <Controller
            
            control={masterHookForm.control}
            //control={searchHookForm.control}
            name="searchData.YYMM"
              //rules={getDateValidation("年月", "yearmonth", false)}
               rules={{
                 required: { value: true, message: "【年月】不可空白!" },
               }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              })  => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                  <ErrorIcon error={error} />
                    <label className={`control-label `}>年月</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-2">
                    <Input
                    value={value ?? ""}
                    type="text"
                    setValue={onChange}
                    //onChange={() => GET_QL_CMP()}
                    numberFormat="pInteger"
                    placeholder="年月"
                    dateType="yearmonth"
                    
                    />
                  </div>
                </>
              )}
            />
          </div>
        </form>
      </RLayout.panelMaster>
    </RLayout>
  );
};

export default Index;
