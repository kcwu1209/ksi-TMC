/**
 * 程式名稱：9.1.21 批次列印目錄項目代號設定
 * 系統代號：IFAA210F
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
import DropDown from "../../Component/DropDown"; //下拉元件使用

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
  const progNo = "IFAA210F";

  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "AITEM_LEVEL",
      width: "100px",
      header: "層級",
    },
    {
      field: "AITEM_SEQ",
      width: "100px",
      header: "項目代號",
    },
    {
      field: "AITEM_NAME",
      width: "300px",
      header: "項目名稱",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8, 11];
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
  const [FUND, setFUND] = useState("");
  const [FUND_NM, setFUND_NM] = useState("");
  const [NO, setNO] = useState("");
  const [NO_NM, setNO_NM] = useState("");

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //查詢條件顯示
      setFUND(a_arg.searchData.AITEM_FUND);
      //更新顯示基金別
      setFUND_NM(
        a_arg.opData.QL_FUND.filter(
          (item) => item.KEY === a_arg.searchData.AITEM_FUND
        )[0].DESC
      );
      //查詢條件顯示
      setNO(a_arg.searchData.AITEM_NO);
      //更新顯示報表種類
      setNO_NM(
        a_arg.opData.QL_TYPE.filter(
          (item) => item.KEY === a_arg.searchData.AITEM_NO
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
      setFUND(searchData.AITEM_FUND);
      //更新顯示基金別
      setFUND_NM(
        opData.QL_FUND.filter((item) => item.KEY === searchData.AITEM_FUND)[0]
          .DESC
      );
      //查詢條件顯示
      setNO(searchData.AITEM_NO);
      //更新顯示報表種類
      setNO_NM(
        opData.QL_TYPE.filter((item) => item.KEY === searchData.AITEM_NO)[0]
          .DESC
      );

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
    },
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {
      masterHookForm.setValue("editRow.AITEM_FUND", searchData.AITEM_FUND);
      masterHookForm.setValue("editRow.AITEM_NO", searchData.AITEM_NO);
    },
    doRefreshOpDataed: () => {},
    searched_error: () => {},
    posting: () => {},
    posted: () => {},
    posted_error: () => {},
    deleting: () => {},
    deleted: () => {},
    copying: () => {},
    copyed: () => {},
    /**
     * 查詢畫面點擊進編輯畫面 edited
     * @param {Array} a_arg
     */
    edited: () => {},
  };

  return (
    <>
      <MLayout
        title={`9.1.21 批次列印目錄項目代號設定(IFAA210F)`}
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
        {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
        <MLayout.rightNavBtn>{<div />}</MLayout.rightNavBtn>

        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-3">
              <Input
                value={FUND_NM}
                setValue={setFUND_NM}
                type="text"
                placeholder="單位"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">報表種類</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={NO_NM}
                setValue={setNO_NM}
                type="text"
                placeholder="報表種類"
                disabled={true}
              />
            </div>
          </div>
        </MLayout.panelGridMaster>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MLayout.panelMaster>
          <Controller
            control={masterHookForm.control}
            name="editRow.AITEM_NO"
            rules={{
              required: { value: true, message: "【報表種類】不可空白!" },
              maxLength: { value: 15, message: "超過15字" },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <ErrorIcon error={error} />
                  <label className={`control-label required-label`}>
                    報表種類
                  </label>
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                  <DropDown
                    value={value}
                    setValue={onChange}
                    data={opData.QL_TYPE}
                  ></DropDown>
                </div>
              </div>
            )}
          />
          <Controller
            control={masterHookForm.control}
            name="editRow.AITEM_FUND"
            rules={{
              required: { value: true, message: "【單位】不可空白!" },
              maxLength: { value: 15, message: "超過15字" },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <ErrorIcon error={error} />
                  <label className={`control-label required-label`}>
                    單位
                  </label>
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                  <DropDown
                    value={value}
                    setValue={onChange}
                    data={opData.QL_FUND}
                  ></DropDown>
                </div>
              </div>
            )}
          />
          <Controller
            control={masterHookForm.control}
            name="editRow.AITEM_LEVEL"
            rules={{
              required: { value: true, message: "【層級】不可空白!" },
              maxLength: { value: 15, message: "超過15字" },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <ErrorIcon error={error} />
                  <label className={`control-label required-label`}>層級</label>
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1">
                  <Input
                    value={value ?? ""}
                    setValue={onChange}
                    type="text"
                    placeholder=""
                  />
                </div>
              </div>
            )}
          />
          <Controller
            control={masterHookForm.control}
            name="editRow.AITEM_SEQ"
            rules={{
              required: { value: true, message: "【項目代號】不可空白!" },
              maxLength: { value: 15, message: "超過15字" },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <ErrorIcon error={error} />
                  <label className={`control-label required-label`}>
                    項目代號
                  </label>
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                  <Input
                    value={value ?? ""}
                    setValue={onChange}
                    type="text"
                    placeholder=""
                  />
                </div>
              </div>
            )}
          />
          <Controller
            control={masterHookForm.control}
            name="editRow.AITEM_NAME"
            rules={{
              required: { value: true, message: "【報表種類名稱】不可空白!" },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <ErrorIcon error={error} />
                  <label className="control-label required-label">
                    項目名稱
                  </label>
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                  <Input
                    value={value ?? ""}
                    setValue={onChange}
                    type="text"
                    placeholder=""
                  />
                </div>
              </div>
            )}
          />
        </MLayout.panelMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AITEM_NO"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>報表種類</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-6">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_TYPE}
                    ></DropDown>
                  </div>
                </div>
              )}
            />

            <Controller
              control={searchHookForm.control}
              name="searchData.AITEM_FUND"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                      <label className="control-label">單位</label>
                    </div>

                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-6">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.QL_FUND}
                      ></DropDown>
                    </div>
                  </div>
                </>
              )}
            />
          </div>
        </MLayout.panelSearch>
      </MLayout>
    </>
  );
};

export default Index;
