/**
 * 程式名稱：90-1-00-介接測試
 * 系統代號：SYSTEMP01
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import Input from "../../Component/Input";
import TLayout from "../../Layout/T_Layout";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuUpdate, doRefreshOpData } from "../../Common/Const";
import swal from "../../Common/SweetAlert";
import DropDown from "../../Component/DropDown";
import { doQuOther } from "../../Common/Const";
import { Checkbox } from "../../Component/Checkbox";
import { DatePicker } from "../../Component/Calendar";

const Index = () => {
  //(必要)程式代碼
  const progNo = "SYSTEMP01";

  // (選) 目前opData 傳入RLayout setOpData props
  const [opData, setOpData] = useState({});
  //(必要) hookform
  const masterHookForm = useForm();
  const searchHookForm = useForm();
  const searchData = searchHookForm.watch("searchData");

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {},

    //--開始執行批次處理 batchOKing ----------------------------------------
    batchOKing: () => {},
    //--取得執行批次處理結果 batchOKed ----------------------------------------
    batchOKed: () => {},
  };

  return (
    <TLayout
      title="90-1-00-介接測試(SYSTEMP01)"
      progNo={progNo}
      masterHookForm={masterHookForm}
      events={events}
      setOpData={setOpData}
      btnTypes={[]}
    >
      <TLayout.panelMaster>
        <form name="searchForm" role="form" className="form-horizontal">
          <div className="grid grid-cols-12 pb-1 pt-3">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-3 control-title">
              <label className="control-label">日期</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-2">
              <Controller
                control={masterHookForm.control}
                name="searchData.SDATE"
                render={({ field: { onChange, value } }) => (
                  <DatePicker
                    value={value ?? ""}
                    setValue={onChange}
                    max={searchData?.SDATE}
                    placeholder={"日期"}
                    locale={"tw"}
                  />
                )}
              />
            </div>
          </div>
        </form>
      </TLayout.panelMaster>
    </TLayout>
  );
};

export default Index;
