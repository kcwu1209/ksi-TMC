/**
 * 程式名稱：資產投保表
 * 系統代號：IFAL030R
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
import { ErrorIcon } from "../../Component/UtilityComponent";
import { KsiEnum } from "../../Common/Config";
import swal from "../../Common/SweetAlert";
import { isEmpty } from "lodash-es";

//按鈕種類:12:匯出、13:匯出Ods、15:預覽、另存Pdf
const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAL030R";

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
      if (searchData.EYYMM < searchData.SYYMM) {
        Errmsg += "日期(迄)不可小於日期(起) !";
      }

      if (Errmsg != "") {
        a_arg.message = Errmsg;
        a_arg.cancel = true;
      }
    },
    expXLSingError: () => {},
    printing: (a_arg) => {
      let Errmsg = "";
      if (searchData.EYYMM < searchData.SYYMM) {
        Errmsg += "日期(迄)不可小於日期(起) !";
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

  return (
    <RLayout
      title="資產投保表(IFAL030R)"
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
                required: { value: true, message: "【投/續保年度】不可空白!" },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                    <label className={`control-label `}>投/續保年度</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-3 lg:col-span-2 xl:col-span-1">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => GET_QL_FUND()}
                      data={opData.QL_YEAR}
                    />
                  </div>
                </>
              )}
            />
          </div>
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
                    <label className={`control-label `}>單位</label>
                  </div>
                  <div className="col-span-9 sm:col-span-9 md:col-span-5 lg:col-span-4 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_FUND}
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
          </div>
        </form>
      </RLayout.panelMaster>
    </RLayout>
  );
};

export default Index;
