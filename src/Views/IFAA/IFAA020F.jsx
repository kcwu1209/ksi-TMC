/**
 * 程式名稱：9.1.2 系統資訊維護檔
 * 系統代號：IFAA020F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import { KsiEnum } from "../../Common/Config";
import { getDateValidation } from "../../Common/Function";
import Input from "../../Component/Input";
import { ErrorIcon } from "../../Component/UtilityComponent";
import DropDown from "../../Component/DropDown";
import { useForm, Controller } from "react-hook-form";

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
  const progNo = "IFAA020F";

  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "ACORE_CMP_NAME",
      width: "250x",
      header: "作業名稱單位",
    },
    {
      field: "ACORE_BYEAR_TYPE",
      width: "100px",
      header: "預算年度",
    },
    {
      field: "ACORE_YEAR_TYPE",
      width: "100px",
      header: "會計年度",
    },
    {
      field: "ACORE_MONTH_TYPE",
      width: "100px",
      header: "結帳月份",
    },
    {
      field: "ACORE_FYEAR_TYPE",
      width: "100px",
      header: "決算年度",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印 15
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
  const [ACORE_CMP, setACORE_CMP] = useState("");
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //更新顯示單位
      setACORE_CMP(
        a_arg.opData.DL_ACORE_CMP.filter(
          (item) => item.KEY === a_arg.searchData.ACORE_CMP
        )[0].DESC
      );
    },
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: (a_arg) => {},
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
      //更新顯示單位
      setACORE_CMP(
        opData.DL_ACORE_CMP.filter(
          (item) => item.KEY === searchData.ACORE_CMP
        )[0].DESC
      );
    },
    searched_error: () => {
      swal.fire({
        title: "searched_error",
        text: "",
        icon: "warning",
      });
    },
    inserted: (a_arg) => {
      masterHookForm.setValue("editRow.ACORE_CMP", opData.DL_ACORE_CMP[0].KEY);
    },
    posting: () => {},
    // posted_error: (a_arg) => {
    //   console.log(a_arg.message.indexOf);
    //   //如果錯誤訊息包含主鍵值不可重覆,則修正訊息
    //   if (a_arg.message.indexOf("主鍵值不可重覆") !== -1) {
    //     a_arg.message = a_arg.message.replace(
    //       "主鍵值不可重覆",
    //       "資料重複，請檢查後再存檔"
    //     );
    //   }
    //   if (a_arg.message.indexOf("字串或二進位資料會被截斷") !== -1) {
    //     a_arg.message = "資料格式錯誤，請檢查！";
    //   }
    // },
    posted_error: (a_arg) => {
      // alert(1);
      // 确保 a_arg 存在
      if (a_arg !== undefined && a_arg !== null) {
        // 确保 a_arg.message 存在且是一个有效的字符串
        if (typeof a_arg.message === "string" && a_arg.message.trim() !== "") {
          // 使用 indexOf 方法查找目标字符串的位置索引
          const index = a_arg.message.indexOf("主鍵值不可重覆");

          // 如果找到目标字符串，则执行替换操作
          if (index !== -1) {
            // 替换目标字符串
            a_arg.message = a_arg.message.replace(
              "主鍵值不可重覆",
              "資料重複，請檢查後再存檔"
            );
          }

          // 同样的逻辑适用于检查另一个字符串
          if (a_arg.message.indexOf("字串或二進位資料會被截斷") !== -1) {
            a_arg.message = "資料格式錯誤，請檢查！";
          }
        } else {
          console.log("a_arg.message is not a valid string");
        }
      } else {
        console.log("a_arg is undefined or null");
      }
    },
  };

  //年度→單位下拉(查詢) 舊檔未使用
  // const GET_QL_FUND = (value) => {
  //   {
  //     let l_delta = newDeltaQuOther();
  //     l_delta.name = "GET_FUND";
  //     l_delta.oldRow["AMACCOUNT_YEAR"] = searchData.AMACCOUNT_YEAR;
  //     doQuOther(progNo, l_delta).then((result) => {
  //       opData.QL_ACORE_CMP = result.GET_FUND;
  //       // 判斷下拉是否有資料
  //       if (opData.QL_ACORE_CMP != null && opData.QL_ACORE_CMP != "") {
  //         // 假設原本有資料但在下拉找不到符合的就預設帶入第一筆
  //         searchData.AMACCOUNT_FUND = opData.QL_ACORE_CMP[0]["KEY"];
  //       }
  //     });
  //   }
  // };

  //年度→單位下拉(編輯)
  // const GET_DL_FUND = function () {
  //   let l_delta = newDeltaQuOther();
  //   l_delta.name = "GET_FUND";
  //   l_delta.oldRow["AMACCOUNT_YEAR"] = editRow.AMACCOUNT_YEAR;
  //   doQuOther(progNo, l_delta).then((result) => {
  //     opData.DL_ACORE_CMP = result.GET_FUND;
  //     // 判斷下拉是否有資料
  //     if (opData.DL_ACORE_CMP != null && opData.DL_ACORE_CMP != "") {
  //       // 假設原本有資料但在下拉找不到符合的就預設帶入第一筆
  //       editRow.AMACCOUNT_FUND = opData.DL_ACORE_CMP[0]["KEY"];
  //     }
  //   });
  // };

  return (
    <>
      <MLayout
        title={`9.1.2 系統資訊維護(IFAA020F)`}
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
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-4">
              <Input
                value={ACORE_CMP}
                setValue={setACORE_CMP}
                type="text"
                disabled={true}
              />
            </div>
          </div>
        </MLayout.panelGridMaster>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MLayout.panelMaster>
          <Controller
            control={masterHookForm.control}
            name="editRow.ACORE_CMP"
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className=" col-span-3 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                  <label className={`control-label required-label`}>單位</label>
                </div>
                <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 ">
                  <DropDown
                    value={value}
                    setValue={onChange}
                    data={opData.DL_ACORE_CMP}
                    disabled={status == KsiEnum.status.edit}
                  />
                </div>
              </div>
            )}
          />
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ACORE_BYEAR_TYPE"
              rules={getDateValidation("預算年度", "year", true)}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-3 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      預算年度
                    </label>
                  </div>
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 ">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      dateType="year"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ACORE_YEAR_TYPE"
              rules={getDateValidation("會計年度", "year", true)}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-3 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      會計年度
                    </label>
                  </div>
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      dateType="year"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ACORE_MONTH_TYPE"
              rules={getDateValidation("結帳月份", "yearmonth", true)}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-3 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      結帳月份
                    </label>
                  </div>
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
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
              name="editRow.ACORE_FYEAR_TYPE"
              rules={getDateValidation("決算年度", "year", true)}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-3 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      決算年度
                    </label>
                  </div>
                  <div className=" col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      dateType="year"
                    />
                  </div>
                </>
              )}
            />
          </div>
        </MLayout.panelMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.ACORE_CMP"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-3 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <label className={`control-label`}> 單位</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_ACORE_CMP}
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
