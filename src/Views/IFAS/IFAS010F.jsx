/**
 * 程式名稱：常用摘要維護
 * 系統代號：IFAS010F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useContext, useState } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import { nvl } from "../../Common/Function";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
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
  const progNo = "IFAS010F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "ANORMI_CODE",
      width: "100px",
      header: "摘要編號",
    },
    {
      field: "ANORMI_NAME",
      width: "800px",
      header: "常用摘要",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11];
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
  const { setShow } = useContext(QuModalContext) || {};

  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {},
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
      if (a_arg.masterData.length === 0) {
        swal.fire({
          title: "輸入範圍內查不到相符合資料，請查明後繼續",
          text: "",
          icon: "",
        });
      }
    },
    searched_error: () => {},
    inserted: () => {
      //新增預設值
      masterHookForm.setValue("editRow.ANORMI_FUND", searchData.ANORMI_FUND);
      //編號抓目前的最大值+1;
      GET_ANORMI_CODE();
      masterHookForm.setValue("editRow.ANORMI_NAME", searchData.NAME);
    },
    posting: () => {},
    posted: () => {},
    deleting: () => {},
    quModalInited: (a_arg) => {
      searchHookForm.setValue(
        "searchData.ANORMI_FUND",
        nvl(a_arg.oldRow["FUND"], "")
      );
      searchHookForm.setValue("searchData.ANORMI_CODE", "");
      searchHookForm.setValue("searchData.ANORMI_NAME", "");
      searchHookForm.setValue(
        "searchData.NAME",
        nvl(a_arg.oldRow["MEMO"], "") //存放新增預設值
      );
      events.doSearch();
    },
  };
  //插入btn 將資料帶回
  const doreturn = () => {

    let a_row = {};
    a_row["FUND"] = searchHookForm.getValues("searchData.ANORMI_FUND");
    events.doGetRow_dblClick(a_row);
    //setShow(false);
  };
  const GET_ANORMI_CODE = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_ANORMI_CODE"; //指定那一個查詢
    l_delta.oldRow["FUND"] = searchHookForm.getValues("searchData.ANORMI_FUND");
    doQuOther(progNo, l_delta).then((result) => {
      masterHookForm.setValue("editRow.ANORMI_CODE", result.ANORMI_CODE);
    });
  };

  return (
    <>
      <MLayout
        title={`常用摘要維護(IFAS010F)`}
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
        <MLayout.rightNavBtn>
          <div
            className={
              "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title pr-1"
            }
          >
            <button className={"web-btn btn-main"} onClick={() => doreturn()}>
              <FontAwesomeIcon icon={faXmark} />
              <span>離開</span>
            </button>
            {/* <button
              className={"web-btn btn-main"}
              onClick={() => setShow(false)}
            >
              
            </button> */}
          </div>
        </MLayout.rightNavBtn>
        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MLayout.panelMaster>
          <div className=" h-[400px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="editRow.ANORMI_CODE"
                rules={{
                  required: { value: false, message: "【摘要編號】不可空白!" },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                      <ErrorIcon error={error} />
                      <label className="control-label required-label ">
                        摘要編號
                      </label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        disabled={status == KsiEnum.status.edit}
                      />
                    </div>
                  </>
                )}
              />
            </div>

            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="editRow.ANORMI_NAME"
                rules={{
                  required: { value: true },
                }}
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                      <label className="control-label">常用摘要</label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-8">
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
          </div>
        </MLayout.panelMaster>
        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.ANORMI_CODE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-3 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-4 control-title">
                    <label className={`control-label`}>摘要編號</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.ANORMI_NAME"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-3 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-4 control-title">
                    <label className={`control-label`}>常用摘要</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />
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
