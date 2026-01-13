/**
 * 程式名稱：9.1.3 單位資訊維護
 * 系統代號：IFAA030F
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
import { Checkbox } from "../../Component/Checkbox";
//「種類」下拉內容

const items1 = [];
items1.push({
  DESC: "0.不檢誤單位",
  KEY: "0",
  icon: null,
});
items1.push({
  DESC: "1.一般監所",
  KEY: "1",
  icon: null,
});
items1.push({
  DESC: "2.外役單位",
  KEY: "2",
  icon: null,
});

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
  const progNo = "IFAA030F";

  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "CMP_CMP",
      width: "150px",
      header: "單位代碼",
    },
    {
      field: "CMP_NAME",
      width: "400px",
      header: "單位名稱",
    },
    {
      field: "CMP_NAME2",
      width: "500px",
      header: "單位簡稱",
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
  const editRow = masterHookForm.getValues("editRow");
  const searchData = searchHookForm.getValues("searchData");
  const [YEAR, setYEAR] = useState("");

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //查詢條件顯示
      setYEAR(a_arg.searchData.CMP_YEAR);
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
      setYEAR(searchData.CMP_YEAR);

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
    },
    doRefreshOpDataed: () => {},
    searched_error: () => {},
    inserted: () => {
      masterHookForm.setValue("editRow.CMP_YEAR", searchData.CMP_YEAR);
    },
    posting: () => {},
    posted: () => {},
    posted_error: () => {},
    deleting: () => {},
    deleted: () => {},
    copying: () => {},
    copyed: () => {},
  };

  //年度→基金別下拉(查詢)
  const GET_YEARFUND = (A) => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_YEARFUND";
    if (A == "1") {
      if (
        editRow.CMP_YEAR != null &&
        editRow.CMP_YEAR != "" &&
        editRow.CMP_CMP != null &&
        editRow.CMP_CMP != ""
      ) {
        l_delta.oldRow["CMP_YEAR"] = editRow.CMP_YEAR;
        l_delta.oldRow["CMP_CMP"] = editRow.CMP_CMP;
      }
    } else {
      if (
        searchData.CMP_YEAR != null &&
        searchData.CMP_YEAR != "" &&
        searchData.CMP_CMP != null &&
        searchData.CMP_CMP != ""
      ) {
        l_delta.oldRow["CMP_YEAR"] = searchData.CMP_YEAR;
        l_delta.oldRow["CMP_CMP"] = searchData.CMP_CMP;
      }
    }
  };
  return (
    <>
      <MLayout
        title={`2.1 單位基本資料(IFAA030F)`}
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
            <div className="col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-3 xl:col-span-3">
              {/* <Input
                value={YEAR}
                setValue={setYEAR}
                type="text"
                placeholder="年度"
                disabled={true}
              /> */}
              <DropDown
                value={YEAR}
                setValue={onchange}
                onChange={() => GET_YEARFUND("2")}
                data={opData.DL_CMP_YEAR}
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
              name="editRow.CMP_YEAR"
              // rules={{
              //   required: { value: true, message: "【年度】不可空白!" },
              // }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label`}>年度</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_YEARFUND("1")}
                      data={opData.QL_CMP_YEAR}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.CMP_CMP"
              rules={{
                required: { value: true, message: "【單位代碼】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title ">
                    <ErrorIcon error={error} />
                    <label className="control-label  required-label">
                      單位代碼
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      // onChange={() => GET_YEARFUND("1")}
                      type="text"
                      isNumberText={true}
                      disabled={status == KsiEnum.status.edit}
                      maxLength={3}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.CMP_NAME2"
              rules={{
                required: { value: true, message: "【簡稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      簡稱
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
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
            <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 mt-2 pl-5">
              <Controller
                control={masterHookForm.control}
                name="editRow.CMP_SUMYN"
                render={({ field: { onChange, value } }) => (
                  <>
                    <Checkbox
                      text="彙編單位"
                      trueValue={"1"}
                      falseValue={"0"}
                      onChange={onChange}
                      selectedValue={value}
                    />
                  </>
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.CMP_NAME"
              rules={{
                required: { value: true, message: "【單位名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title ">
                    <ErrorIcon error={error} />
                    <label className="control-label  required-label">
                      單位名稱
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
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
            <Controller
              control={masterHookForm.control}
              name="editRow.CMP_NAME1"
              rules={{
                required: { value: true, message: "【基金名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label  required-label">
                      基金名稱
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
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
          </div>

          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.CMP_TAXID"
              rules={{
                required: { value: false, message: "【統一編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">統一編號</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={10}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div
            style={{
              width: "100%",
              backgroundColor: "#fff",
              border: "1px solid #678a74",
            }}
            className="flex flex-wrap form-group "
          >
            <Controller
              control={masterHookForm.control}
              name=""
              rules={{}}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div
                    style={{
                      color: "#333",
                      borderColor: "#678a74",
                    }}
                    className="panel border w-full "
                  >
                    <div
                      className="panel"
                      style={{
                        backgroundColor: "#f5f5f5",
                        borderBottom: "1px solid #ddd",
                        paddingBottom: "0.5rem",
                        paddingTop: "0.5rem",
                        paddingLeft: "1.25rem",
                        paddingRight: "1.5rem",
                      }}
                    >
                      其他設定
                    </div>
                    <div className="panle-body pt-2">
                      <div className="flex flex-wrap ">
                        <Controller
                          control={masterHookForm.control}
                          name="editRow.CMP_SEQ"
                          rules={{
                            required: {
                              value: true,
                              message: "【機關排列順序】不可空白!",
                            },
                          }}
                          render={({
                            field: { onChange, value },
                            fieldState: { error },
                          }) => (
                            <>
                              <div className="w-full md:w-2/12 control-title required-label">
                                <ErrorIcon error={error} />
                                <label className="control-label">
                                  機關排列順序
                                </label>
                              </div>
                              <div className="w-full md:w-1/12">
                                <Input
                                  value={value ?? ""}
                                  setValue={onChange}
                                  type="text"
                                  isNumberText
                                  maxLength={3}
                                />
                              </div>
                            </>
                          )}
                        />
                      </div>
                    </div>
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
              name="searchData.CMP_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label required-label`}>
                      年度
                    </label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-3 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_YEARFUND("2")}
                      data={opData.DL_CMP_YEAR}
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
