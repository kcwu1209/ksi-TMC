/**
 * 程式名稱：90.1.03.使用者密碼變更
 * 系統代號：SYSPAS020
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import Input from "../../Component/Input";
import TLayout from "../../Layout/T_Layout";
import { useState, useContext } from "react";
import { useForm, Controller } from "react-hook-form";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuUpdate, doRefreshOpData } from "../../Common/Const";
import swal from "../../Common/SweetAlert";
import { LoadingContext } from "../Shared/Layout";
import { useNavigate } from "react-router-dom";

const Index = () => {
  //(必要)程式代碼
  const progNo = "SYSPAS020";
  // (選) 目前opData 傳入RLayout setOpData props
  const [opData, setOpData] = useState({});
  //(必要) hookform
  const masterHookForm = useForm();
  const navigate = useNavigate();
  const { showloading, setshowloading } = useContext(LoadingContext);

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {},
    //--開始執行批次處理 batchOKing ----------------------------------------
    batchOKing: (a_arg) => {
      if (masterHookForm.getValues("searchData.NEWPASS_WD").length < 8) {
        a_arg.cancel = true;
        a_arg.message = "新密碼長度必須大於8";
        setshowloading(false);
        return;
      }
      if (
        masterHookForm.getValues("searchData.NEWPASS_WD") !=
        masterHookForm.getValues("NEWPASS_WD_CHECK")
      ) {
        a_arg.cancel = true;
        a_arg.message = "新密碼兩次輸入不一樣！";
        setshowloading(false);
        return;
      }
      if (
        masterHookForm.getValues("searchData.NEWPASS_WD") ==
          masterHookForm.getValues("OLDPASS_WD") &&
        masterHookForm.getValues("searchData.NEWPASS_WD") ==
          masterHookForm.getValues("NEWPASS_WD_CHECK")
      ) {
        a_arg.cancel = true;
        a_arg.message = "[新密碼]與[原密碼]不可相同！";
        setshowloading(false);
        return;
      }
      if (!a_arg.cancel) {
        var l_delta = newDeltaQuOther();
        l_delta.name = "SYSPASMI"; //指定那一個查詢
        l_delta.oldRow.PASS_NO = masterHookForm.getValues("searchData.PASS_NO"); //參數值
        l_delta.oldRow.NEWPASS_WD = masterHookForm.getValues(
          "searchData.NEWPASS_WD"
        ); //參數值
        l_delta.oldRow.OLDPASS_WD = masterHookForm.getValues("OLDPASS_WD"); //參數值
        doQuUpdate(progNo, l_delta)
          .then(() => {
            masterHookForm.setValue("OLDPASS_WD", "");
            masterHookForm.setValue("searchData.NEWPASS_WD", "");
            masterHookForm.setValue("NEWPASS_WD_CHECK", "");
            // success
            swal.fire("密碼已修改,請重新登入", "", "success").then(() => {
              localStorage.removeItem("key");
              navigate("/Login");
            });

            setshowloading(false);
          })
          .catch((error) => {
            // 處理後端返回的錯誤訊息
            swal.fire("錯誤", error.response.data.ExceptionMessage, "error");
            setshowloading(false);
          });
      }
      a_arg.cancel = true;
    },
    //--取得執行批次處理結果 batchOKed ----------------------------------------
    batchOKed: () => {},
  };

  return (
    <TLayout
      title="90.1.03.使用者密碼維護(SYSPAS020)"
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
              <label className="control-label">帳號</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Controller
                control={masterHookForm.control}
                name="searchData.PASS_NO"
                render={({ field: { onChange, value } }) => (
                  <Input
                    type="text"
                    value={value ?? ""}
                    setValue={onChange}
                    disabled
                  />
                )}
              />
            </div>
          </div>
          <div className="grid grid-cols-12 pb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-3 control-title">
              <label className="control-label">使用者名稱</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Controller
                control={masterHookForm.control}
                name="searchData.PASS_NA"
                render={({ field: { onChange, value } }) => (
                  <Input
                    type="text"
                    value={value ?? ""}
                    setValue={onChange}
                    disabled
                  />
                )}
              />
            </div>
          </div>
          <div className="grid grid-cols-12 pb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-3 control-title">
              <label className="control-label">原密碼</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Controller
                control={masterHookForm.control}
                name="OLDPASS_WD"
                render={({ field: { onChange, value } }) => (
                  <Input
                    type="text"
                    value={value ?? ""}
                    setValue={onChange}
                    isMask
                    maskFrom={1}
                    maskCnt={30}
                  />
                )}
              />
            </div>
          </div>
          <div className="grid grid-cols-12 pb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-3 control-title">
              <label className="control-label">新密碼</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Controller
                control={masterHookForm.control}
                name="searchData.NEWPASS_WD"
                render={({ field: { onChange, value } }) => (
                  <Input
                    type="text"
                    value={value ?? ""}
                    setValue={onChange}
                    isMask
                    maskFrom={1}
                    maskCnt={30}
                  />
                )}
              />
            </div>
          </div>
          <div className="grid grid-cols-12 pb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-3 control-title">
              <label className="control-label">密碼確認</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Controller
                control={masterHookForm.control}
                name="NEWPASS_WD_CHECK"
                render={({ field: { onChange, value } }) => (
                  <Input
                    type="text"
                    value={value ?? ""}
                    setValue={onChange}
                    isMask
                    maskFrom={1}
                    maskCnt={30}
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
