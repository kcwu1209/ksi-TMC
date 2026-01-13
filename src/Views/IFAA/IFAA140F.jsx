/**
 * 程式名稱：9.1.14 員工職稱代碼維護
 * 系統代號：IFAA140F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { doQuOther, doRefreshOpData } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown";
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
  const progNo = "IFAA140F";

  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "ASTAFF_CODE",
      width: "100px",
      header: "職稱代碼",
    },
    {
      field: "ASTAFF_NAME",
      width: "300px",
      header: "職稱",
    },
    {
      field: "ASTAFF_CODE1_NA",
      width: "200px",
      header: "任用類別",
    },
    {
      field: "ASTAFF_CODE2_NA",
      width: "200px",
      header: "聘用及約僱類別",
    },
    {
      field: "ASTAFF_TYPE2_NAME",
      width: "300px",
      header: "員額種類",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11];
  //(必要)  4. panelMaster hookform 傳入Mlayout元件
  const masterHookForm = useForm();
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();
  const editRow = masterHookForm.watch("editRow");

  // (選) 目前opData (object) 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status (KsiEnum.status)   set方法必須傳入MLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData (目前這頁的grid陣列資料 不共享Mlayout裡的rowdata)  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (選) 目前選中的RowData (該筆資料object 不共享Mlayout裡的selection)  set方法必須傳入MLayout setSelection props
  const [selection, setSelection] = useState({});

  const searchData = searchHookForm.getValues("searchData");
  const [YEAR, setYEAR] = useState("");
  const [CMP, setCMP] = useState("");
  const [CMP_NM, setCMP_NM] = useState("");

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //查詢條件顯示
      setYEAR(a_arg.searchData.ASTAFF_YEAR);
      //更新顯示年度基金別
      setCMP_NM(
        a_arg.opData.QL_ASTAFF_CMP.filter(
          (item) => item.KEY === a_arg.searchData.ASTAFF_CMP
        )[0].DESC
      );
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
      //查詢條件顯示
      setYEAR(searchData.ASTAFF_YEAR);
      //更新顯示年度基金別
      setCMP_NM(
        opData.QL_ASTAFF_CMP.filter(
          (item) => item.KEY === searchData.ASTAFF_CMP
        )[0].DESC
      );

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
    },
    inserted: () => {
      masterHookForm.setValue("editRow.ASTAFF_YEAR", searchData.ASTAFF_YEAR);
      masterHookForm.setValue("editRow.ASTAFF_CMP", searchData.ASTAFF_CMP);
    },

    posted_error: (a_arg) => {
      //如果錯誤訊息包含主鍵值不可重覆,則修正訊息
      if (a_arg.msg.indexOf("主鍵值不可重覆") != -1) {
        a_arg.msg = a_arg.msg.replace(
          "主鍵值不可重覆",
          "資料重複，請檢查後再存檔"
        );
      }
      if (a_arg.msg.indexOf("字串或二進位資料會被截斷") != -1) {
        a_arg.msg = "資料格式錯誤，請檢查！";
      }
    },
  };

  //編輯欄位 年度基金別連動
  const GET_DL_CMP = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_CMP";
    l_delta.oldRow["ASTAFF_YEAR"] = editRow.ASTAFF_YEAR;
    doQuOther(progNo, l_delta).then((result) => {
      opData.DL_ASTAFF_CMP = result.GET_CMP;
      //判斷下拉是否有資料、原選取值是否還可選
      if (opData.DL_ASTAFF_CMP != "" && opData.DL_ASTAFF_CMP != null) {
        //預設帶入第一筆
        masterHookForm.setValue(
          "editRow.ASTAFF_CMP",
          opData.DL_ASTAFF_CMP[0].KEY
        );
      }
    });
  };

  //查詢欄位 年度基金別連動
  const GET_QL_CMP = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_CMP";
    l_delta.oldRow["ASTAFF_YEAR"] = searchData.ASTAFF_YEAR;
    doQuOther(progNo, l_delta).then((result) => {
      opData.QL_ASTAFF_CMP = result.GET_CMP;
      // 判斷下拉是否有資料、原選取值是否還可選
      if (opData.QL_ASTAFF_CMP != "" && opData.QL_ASTAFF_CMP != null) {
        //預設帶入第一筆
        masterHookForm.setValue(
          searchData.ASTAFF_CMP,
          opData.QL_ASTAFF_CMP[0].KEY
        );
      }
    });
  };

  return (
    <>
      <MLayout
        title={`2.13 員工職稱代碼維護(IFAA140F)`}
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
        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">年度</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <DropDown
                value={YEAR}
                setValue={setYEAR}
                onChange={() => {}}
                data={opData.QL_ASTAFF_YEAR ?? []}
                disabled
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-4">
              <Input
                value={CMP_NM}
                setValue={setCMP_NM}
                type="text"
                placeholder="單位"
                disabled={true}
              />
            </div>
          </div>
        </MLayout.panelGridMaster>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ASTAFF_YEAR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label required-label">年度</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-3 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_DL_CMP()}
                      data={opData.DL_ASTAFF_YEAR}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.ASTAFF_CMP"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className={`control-label required-label`}>
                      單位
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_ASTAFF_CMP}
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
              name="editRow.ASTAFF_CODE"
              rules={{
                required: { value: true, message: "【職稱代碼】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      職稱代碼
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      isNumberText
                      maxLength={10}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.ASTAFF_NAME"
                    rules={{
                      required: { value: true, message: "【職稱】不可空白!" },
                    }}
                    render={({
                      field: { onChange, value },
                      fieldState: { error },
                    }) => (
                      <>
                        <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                          <ErrorIcon error={error} />
                          <label className="control-label required-label">
                            職稱
                          </label>
                        </div>
                        <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3">
                          <Input
                            value={value ?? ""}
                            setValue={onChange}
                            type="text"
                            maxLength={60}
                          />
                        </div>
                      </>
                    )}
                  />
                </>
              )}
            />
          </div>

          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ASTAFF_CODE1"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label ">任用類別</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_ASTAFF_CODE1}
                      placeholder="請選擇"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ASTAFF_CODE2"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label ">聘用及約僱類別</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_ASTAFF_CODE2}
                      placeholder="請選擇"
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ASTAFF_TYPE2"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label ">員額種類</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_ASTAFF_TYPE2}
                      placeholder="請選擇"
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
              name="searchData.ASTAFF_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label `}>年度</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-3 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_QL_CMP()}
                      data={opData.QL_ASTAFF_YEAR}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.ASTAFF_CMP"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label `}>單位</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-8">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_ASTAFF_CMP}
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
