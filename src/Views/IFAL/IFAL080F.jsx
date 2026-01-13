/**
 * 程式名稱：資產保管人員資料建檔
 * 系統代號：IFAL080F
 * 作    者：謝宗倫
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
// Layout
import MLayout from "../../Layout/M_Layout";
// Common
import swal from "../../Common/SweetAlert";
import { KsiEnum } from "../../Common/Config";
import { doQuOther, doRefreshOpData } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { IsRequired, isEmpty } from "../../Common/Function";
// Component
import Input from "../../Component/Input";
import DropDown from "../../Component/DropDown";
import { ErrorIcon } from "../../Component/UtilityComponent";

const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAL080F";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "LPN_DEPT",
      width: "240px",
      header: "部門",
    },
    {
      field: "LPN_NO",
      width: "240px",
      header: "員工編號",
    },
    {
      field: "LPN_NAME",
      width: "240px",
      header: "員工姓名",
    },
    {
      field: "LPN_TEL",
      width: "180px",
      header: "分機",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11];

  // (選) 目前opData 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status  set方法必須傳入MDLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  const statusRef = useRef(KsiEnum.status.browse);
  const setStatusRef = (value) => {
    statusRef.current = value;
  };
  //(必要) hookform
  const masterHookForm = useForm();
  //(必要) hookform
  const searchHookForm = useForm();
  const [selection, setSelection] = useState({});
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");

  //這裡是抓搜尋值
  const [LPN_CMP, setLPN_CMP] = useState("");
  const [LPN_CMP_NM, setLPN_CMP_NM] = useState("");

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

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //查詢條件顯示
      setLPN_CMP(a_arg.searchData.LPN_CMP);
      //更新顯示單位
      setLPN_CMP_NM(
        a_arg.opData.QL_PERSON_FUND.filter(
          (item) => item.KEY === a_arg.searchData.LPN_CMP
        )[0].DESC
      );
    },
    scrolled: (a_arg) => {
      //GET_DL_LPN_DEPT1(a_arg);
    },
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: (a_arg) => {
      var Errmsg = "";
      if (isEmpty(searchHookForm.getValues("searchData.LPN_CMP"))) {
        Errmsg += "單位別不可空白!";
      }
      if (Errmsg != "") {
        a_arg.message = Errmsg;
        a_arg.cancel = true;
      }
    },
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      //查詢條件顯示
      setLPN_CMP(searchData.LPN_CMP);
      //更新顯示單位
      setLPN_CMP_NM(
        opData.QL_PERSON_FUND.filter(
          (item) => item.KEY === searchData.LPN_CMP
        )[0].DESC
      );

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
    },
    inserted: () => {
      masterHookForm.setValue("editRow.LPN_CMP", searchData.N_FUND);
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

  //取得部門 單位→部門下拉(編輯)
  const GET_DL_LPN_DEPT = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DL_PERSON_DEPT";
    l_delta.oldRow["PERSON_FUND"] = editRow.LPN_CMP;
    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_PERSON_DEPT: result.GET_DL_PERSON_DEPT,
        };
        return newData;
      });

      //判斷下拉是否有資料、原選取值是否還可選
      if (opData.DL_PERSON_DEPT != "" && opData.DL_PERSON_DEPT != null) {
        //預設帶入第一筆
        masterHookForm.setValue(
          "editRow.LPN_DEPT",
          opData.DL_PERSON_DEPT[0].KEY
        );
      }
    });
  };

  return (
    <>
      <MLayout
        title={`資產保管人員資料建檔(IFAL080F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        events={events}
        columnDefs={columnDefs}
        selection={selection}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        setOpData={setOpData}
        setStatus={setStatus}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1 pt-2 pb-5">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label"> 單位別</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={LPN_CMP_NM ?? ""}
                setValue={setLPN_CMP_NM}
                type="text"
                placeholder=" 單位別"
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
              name="editRow.LPN_CMP"
              rules={{
                required: { value: true, message: "【 單位別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      單位別
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => GET_DL_LPN_DEPT()}
                      data={opData.DL_PERSON_FUND ?? []}
                      disabled={status == KsiEnum.status.edit}
                      clearable
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LPN_DEPT"
              rules={{
                required: {
                  value: true,
                  message: "【部門】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">部門</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.DL_PERSON_DEPT ?? []}
                      clearable
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LPN_NO"
              rules={{
                required: { value: true, message: "【員工編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      員工編號
                    </label>
                  </div>
                  <div className="col-span-3">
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
              name="editRow.LPN_NAME"
              rules={{
                required: {
                  value: true,
                  message: "【員工姓名】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      員工姓名
                    </label>
                  </div>
                  <div className="col-span-3">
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
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.LPN_TEL"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">分機</label>
                  </div>
                  <div className="col-span-3">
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
        </MLayout.panelMaster>

        {/* 查詢的Search Panel panelSearch */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.LPN_CMP"
              rules={{
                required: { value: true, message: "【單位別】不可空白!" },
              }}
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label required-label">
                      單位別
                    </label>
                  </div>
                  <div className="col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.QL_PERSON_FUND ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.LPN_DEPT"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">部門</label>
                  </div>
                  <div className="col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.DL_PERSON_DEPT ?? []}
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
