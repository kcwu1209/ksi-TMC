/**
 * 程式名稱：固定資產盤點表
 * 系統代號：IFAL020R
 * 作    者：陳鉦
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
import { IsRequiredD, IsReadOnlyD } from "../../Common/Function";
import { IsRequired, IsReadOnly } from "../../Common/Function";



//按鈕種類:12:匯出
const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAL020R";

  // (選) 目前opData 傳入RLayout setOpData props
  const [opData, setOpData] = useState({});
  //(必要) hookform
  const masterHookForm = useForm({});
  const searchData = masterHookForm.watch("searchData", {});

  // // 監聽 searchData.YEAR 變化
  useEffect(() => {
    if (!searchData.YEAR) {
      masterHookForm.setValue("searchData.FUND_NO", ""); // 
    } else {
      GET_QL_FUND();
    }
  }, [searchData.YEAR]);


  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: async () => {
      masterHookForm.setValue("searchData.YEAR", "");      
      masterHookForm.setValue("searchData.FUND_NO", "");
    },
    expXLSing: (a_arg) => {
      //查詢年度限制
      // var msg = "";
      // if (
      //   (searchData.SYYMM.length != 3 &&
      //     searchData.SYYMM.length != 5 &&
      //     searchData.SYYMM.length != 0) ||
      //   (searchData.EYYMM.length != 3 &&
      //     searchData.EYYMM.length != 5 &&
      //     searchData.EYYMM.length != 0)
      // ) {
      //   msg += "[取得年月]長度須為3碼或5碼";
      // } else if (searchData.SYYMM.length == 5) {
      //   let mm = searchData.SYYMM.substring(3, 5);
      //   if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
      //     msg += "[取得年月]的月資料不正確";
      //   }
      // } else if (searchData.EYYMM.length == 5) {
      //   let mm = searchData.EYYMM.substring(3, 5);
      //   if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
      //     msg += "[取得年月]的月資料不正確";
      //   }
      // }
      // if (searchData.EYYMM < searchData.SYYMM) {
      //   msg += "[取得年月起]不可大於[取得年月迄]";
      // }
      // if (msg != "") {
      //   a_arg.cancel = true;
      //   a_arg.message = msg;
      //   return;
      // }
    },
    expXLSingError: () => {},
    printing: (a_arg) => {
      //查詢年度限制
      // var msg = "";
      // if (
      //   (searchData.SYYMM.length != 3 &&
      //     searchData.SYYMM.length != 5 &&
      //     searchData.SYYMM.length != 0) ||
      //   (searchData.EYYMM.length != 3 &&
      //     searchData.EYYMM.length != 5 &&
      //     searchData.EYYMM.length != 0)
      // ) {
      //   msg += "[取得年月]長度須為3碼或5碼";
      // } else if (searchData.SYYMM.length == 5) {
      //   let mm = searchData.SYYMM.substring(3, 5);
      //   if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
      //     msg += "[取得年月]的月資料不正確";
      //   }
      // } else if (searchData.EYYMM.length == 5) {
      //   let mm = searchData.EYYMM.substring(3, 5);
      //   if (parseInt(mm) <= 0 || parseInt(mm) > 12) {
      //     msg += "[取得年月]的月資料不正確";
      //   }
      // }
      // if (searchData.EYYMM < searchData.SYYMM) {
      //   msg += "[取得年月起]不可大於[取得年月迄]";
      // }
      // if (msg != "") {
      //   a_arg.cancel = true;
      //   a_arg.message = msg;
      //   return;
      // }
    },
  };

  //財產類別連動資產編號下拉
  const GET_QL_NO = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_QL_NO";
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
        masterHookForm.setValue("searchData.NO", opData.QL_NO[0].KEY);
      }
    });
  };

  //部門連動人員下拉
  const CHANGE_NO = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "CHANGE_NO";
    l_delta.oldRow["PTDEPT"] = searchData.PTDEPT;
    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_PTNO: result.GET_NO,
        };
        return newData;
      });

      //判斷下拉是否有資料
      if (opData.QL_PTNO != "" && opData.QL_PTNO != null) {
        masterHookForm.setValue("searchData.PTNO", opData.QL_PTNO[0].KEY);
      }
    });
  };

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

        masterHookForm.setValue("searchData.SYYMM", "");
        masterHookForm.setValue("searchData.EYYMM", "");
        masterHookForm.setValue("searchData.PTDEPT", "");
        masterHookForm.setValue("searchData.PTNO", "");
        masterHookForm.setValue("searchData.SPLC", "");
        masterHookForm.setValue("searchData.KIND", "");
        //masterHookForm.setValue("searchData.NO", "");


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

    //取得保管部門 單位→保管部門下拉(編輯)
    const GET_QL_PTDEPT = function () {
      let l_delta = newDeltaQuOther();
      l_delta.name = "GET_QL_PTDEPT";
      l_delta.oldRow["FUND"] = searchData.FUND;
      l_delta.oldRow["YEAR"] = searchData.YEAR;
  
      doQuOther(progNo, l_delta).then((result) => {
        setOpData((prevData) => {
          const newData = {
            ...prevData,
            QL_PTDEPT: result.QL_PTDEPT,
          };
  
          return newData;
        });
  
        masterHookForm.setValue("searchData.SYYMM", "");
        masterHookForm.setValue("searchData.EYYMM", "");
        masterHookForm.setValue("searchData.PTDEPT", "");
        masterHookForm.setValue("searchData.PTNO", "");
        masterHookForm.setValue("searchData.SPLC", "");
        masterHookForm.setValue("searchData.KIND", "");
        //masterHookForm.setValue("searchData.NO", "");
  
        //判斷下拉是否有資料
        if (opData.QL_PTDEPT != "" && opData.QL_PTDEPT != null) {
          //masterHookForm.setValue("searchData.PTDEPT", opData.QL_PTDEPT[0].KEY);
        }
      });
    };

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

    //取得資產類別 單位→資產類別下拉(編輯)
  const GET_QL_KIND = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_QL_KIND";
    l_delta.oldRow["FUND"] = searchData.FUND;
    l_delta.oldRow["YEAR"] = searchData.YEAR;
    

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_KIND: result.QL_KIND,  
        };

        return newData;
      });

      masterHookForm.setValue("searchData.SYYMM", "");
      masterHookForm.setValue("searchData.EYYMM", "");
      masterHookForm.setValue("searchData.PTDEPT", "");
      masterHookForm.setValue("searchData.PTNO", "");
      masterHookForm.setValue("searchData.SPLC", "");
      masterHookForm.setValue("searchData.KIND", "");

      //判斷下拉是否有資料
      if (opData.QL_KIND != "" && opData.QL_KIND != null) {
        masterHookForm.setValue("searchData.KIND", opData.QL_KIND[0].KEY);
      }
    });
  };

  return (
    <RLayout
      title="固定資產盤點表(IFAL020R)"
      progNo={progNo}
      masterHookForm={masterHookForm}
      events={events}
      setOpData={setOpData}
      btnTypes={[12, 13, 15]}
    >
      <RLayout.panelMaster>
        <form name="searchForm" role="form" className="form-horizontal">
                  <div className="grid grid-cols-12 mb-1 pt-5">
                              <Controller
                                control={masterHookForm.control}
                                name="searchData.YEAR"
                                rules={{
                                  required: { 
                                    value: true,
                                    message: "【年度】不可空白!" },
                                }}
                                render={({
                                  field: { onChange, value },
                                  fieldState: { error },
                                }) => (
                                  <>
                                    <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                                    <ErrorIcon error={error} />
                                      <label className={`control-label required-label `}>年度</label>
                                    </div>
                                    <div className="col-span-9 sm:col-span-9 md:col-span-3 lg:col-span-2 xl:col-span-1">
                                      <DropDown
                                        value={value ?? ""}
                                        setValue={onChange}
                                        onChange={() => GET_QL_FUND()}
                                        data={opData.QL_YEAR ?? []}
                                      />
                                    </div>
                                  </>
                                )}
                              />
                            </div> 
                            <div className="grid grid-cols-12 mb-1">
                              <Controller
                                control={masterHookForm.control}
                                name="searchData.FUND_NO"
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
                                        value={value ?? ""}
                                        setValue={onChange}
                                        data={opData.QL_FUND ?? []}
                                        onChange={() => {
                                          GET_QL_PTDEPT(),
                                            //GET_QL_SPLC(),
                                            GET_QL_KIND();
                                            //GET_QL_NO();
                                        }}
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
                          required: { value: true, message: "【取得日期】不可空白!" },
                        }}
                        render={({
                          field: { onChange, value },
                          fieldState: { error },
                        }) => (
                          <>
                            <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                              <ErrorIcon error={error} />
                              <label className="control-label">取得日期</label>
                            </div>
                            <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-1">
                            <DatePicker value={value ?? ""} setValue={onChange} />
                            </div>
                          </>
                        )}
                      />
                    
            <Controller
              control={masterHookForm.control}
              name="searchData.EYYMM"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div
                    className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1 control-title"
                    style={{ textAlign: "center" }}
                  >
                    <ErrorIcon error={error} />
                    <label className="control-label">~</label>
                  </div>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-1">
                  <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.PTDEPT"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label`}>保管部門</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-2">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => CHANGE_NO()}
                      data={opData.QL_PTDEPT ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1 ">
            <Controller
              control={masterHookForm.control}
              name="searchData.PTNO"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label `}>保管人員</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.QL_PTNO ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.SPLC"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label `}>存放地點</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.QL_SPLC ?? []}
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
                    />
                  </div>
                </>
              )}
            />
          </div> */}
                    <div className="grid grid-cols-12 mb-1 ">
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
                            <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-2">
                              <DropDown
                                value={value ?? ""}
                                setValue={onChange}
                                //onChange={() => GET_QL_NO()}
                                data={opData.QL_KIND ?? []}
                              />
                            </div>
                          </>
                        )}
                      />
                    </div>
          {/* <div className="grid grid-cols-12 mb-1">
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
                      value={value ?? []}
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
