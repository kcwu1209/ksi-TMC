/**
 * 程式名稱：固定資產取得明細表
 * 系統代號：IFAL050R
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
  const progNo = "IFAL050R";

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
      if (Errmsg != "") {
        a_arg.message = Errmsg;
        a_arg.cancel = true;
      }
    },
    expXLSingError: () => {},
    printing: (a_arg) => {
      let Errmsg = "";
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
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };
  //取得保管部門 單位→保管部門下拉(編輯)
  const GET_ASSET_PERSONDL = () => {
    const l_delta = newDeltaQuOther();
    l_delta.name = "GET_ASSET_PERSONDL";

    // 如果提供了 arg，就使用 arg.oldRow，否則使用全域變數 editRow
    const LAST_CMP = searchData.FUND;
    const LAST_KEEP_DEPT = searchData.PTDEPT;

    Object.assign(l_delta.oldRow, {
      LAST_CMP: LAST_CMP,
      LAST_KEEP_DEPT: LAST_KEEP_DEPT,
    });

    doQuOther(progNo, l_delta)
      .then((result) =>
        setOpData((prevData) => ({
          ...prevData,
          DL_FPPTYACQM_PTNO: result.DL_FPPTYACQM_PTNO,
        }))
      )
      .catch((error) => {
        console.error("Error in GET_ASSET_PERSONDL:", error);
      });
  };

  return (
    <RLayout
      title="固定資產取得明細表(IFAL050R)"
      progNo={progNo}
      masterHookForm={masterHookForm}
      events={events}
      setOpData={setOpData}
      btnTypes={[12, 13, 15]}
    >
      <RLayout.panelMaster>
        <form name="searchForm" role="form" className="form-horizontal">
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.FUND"
              rules={{
                required: { value: true, message: "【單位別】不可空白!" },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label required-label`}>
                      單位別
                    </label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-3">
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
              name="searchData.SYYMM"
              rules={{
                required: { value: true, message: "【取得日期】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      取得日期
                    </label>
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
              rules={{
                required: { value: true, message: "【取得日期】不可空白!" },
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
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_ASSET_PERSONDL()}
                      data={opData.DL_FPPTYACQM_PTDEPT ?? []}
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
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FPPTYACQM_PTNO ?? []}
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
                    <label className={`control-label`}>存放地點</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-5 xl:col-span-6">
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
          <div className="grid grid-cols-12 mb-6">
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
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-5 xl:col-span-6">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_LAST_KIND ?? []}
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
                      value={value}
                      setValue={onChange}
                      data={opData.QL_NO ?? []}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1 pb-5">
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
