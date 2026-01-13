/**
 * 程式名稱：9.1.7 用途別代碼維護
 * 系統代號：IFAA070F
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
import { PartialLayout } from "../../Layout/layout_component";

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
  const progNo = "IFAA070F";

  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "AUSE_CODE",
      width: "100px",
      header: "科目代碼",
    },
    {
      field: "AUSE_NAME",
      width: "300px",
      header: "科目名稱",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；999：列印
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

  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.getValues("searchData");
  const [AUSE_YEAR, setAUSE_YEAR] = useState("");
  const [AUSE_CMP, setAUSE_CMP] = useState("");
  const [remark, setRemark] = useState("");

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //更新顯示年度基金別
      setAUSE_YEAR(a_arg.searchData.AUSE_YEAR);
      setAUSE_CMP(
        a_arg.opData.DL_AUSE_CMP.filter(
          (item) => item.KEY === a_arg.searchData.AUSE_CMP
        )[0].DESC
      );
      // get_acc();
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
      //更新顯示基金別
      setAUSE_YEAR(searchData.AUSE_YEAR);
      setAUSE_CMP(
        a_arg.opData.DL_AUSE_CMP.filter(
          (item) => item.KEY === a_arg.searchData.AUSE_CMP
        )[0].DESC
      );
    },
    inserted: () => {
      masterHookForm.setValue("editRow.AUSE_YEAR", searchData.AUSE_YEAR);
      masterHookForm.setValue("editRow.AUSE_CMP", searchData.AUSE_CMP);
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
    printing_error: (a_arg) => {
      if (a_arg.msg.indexOf("666") != -1) {
        a_arg.msg = "輸入範圍內查不到相符合資料，請查明後繼續";
      }
    },
    expXLSing_error: (a_arg) => {
      if (a_arg.msg.indexOf("666") != -1) {
        a_arg.msg = "輸入範圍內查不到相符合資料，請查明後繼續";
      }
    },
  };

  //年度→基金別下拉(編輯)
  const GET_DL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["YEAR"] = editRow.AUSE_YEAR;
    doQuOther(progNo, l_delta).then((result) => {
      opData.DL_AUSE_CMP = result.GET_FUND;
      // 判斷下拉是否有資料
      if (opData.DL_AUSE_CMP != null && opData.DL_AUSE_CMP != "") {
        // 假設原本有資料但在下拉找不到符合的就預設帶入第一筆
        masterHookForm.setValue("editRow.AUSE_CMP", opData.DL_AUSE_CMP[0].KEY);
      } else if (editRow.AUSE_CMP == null) {
        masterHookForm.setValue("editRow.AUSE_CMP", opData.DL_AUSE_CMP[0].KEY);
      }
      //取得會科階層名稱
      if (editRow.AUSE_YEAR.length != 0 && editRow.AUSE_CODE.length <= 10) {
        get_acc();
      }
    });
  };

  //年度→基金別下拉(查詢)
  const GET_QL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["YEAR"] = searchData.AUSE_YEAR;
    doQuOther(progNo, l_delta)
      .then((result) => {
        const updatedOpData = { ...opData, QL_AUSE_CMP: result.GET_FUND };
        setOpData(updatedOpData);
        //判斷下拉是否有資料、原選取值是否還可選
        if (
          updatedOpData.QL_AUSE_CMP != "" &&
          !updatedOpData.QL_AUSE_CMP.filter(
            (item) => (item.KEY === searchData.AUSE_CMP) == null
          )
        ) {
          searchHookForm.setValue(
            "searchData.AUSE_CMP",
            updatedOpData.QL_AUSE_CMP[0].KEY
          );
        } else if (searchData.AUSE_CMP == null) {
          searchHookForm.setValue(
            "searchData.AUSE_CMP",
            updatedOpData.QL_AUSE_CMP[0].KEY
          );
        }
        searchHookForm.trigger("searchData.AUSE_CMP");
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //取得會科階層名稱
  const get_acc = () => {
    if (editRow.AUSE_YEAR.length != 0 && editRow.AUSE_CODE.length <= 10) {
      var l_delta = newDeltaQuOther();
      l_delta.name = "GET_ACC"; //指定那一個查詢
      l_delta.oldRow["AUSE_CODE"] = editRow.AUSE_CODE;
      l_delta.oldRow["AUSE_YEAR"] = editRow.AUSE_YEAR;
      // l_delta.oldRow.AUSE_ID = "AUSE_ID";
      l_delta.oldRow["AUSE_CMP"] = editRow.AUSE_CMP;
      doQuOther(progNo, l_delta).then(function (result) {
        masterHookForm.setValue("editRow.REMARK", result.REMARK);
        setRemark(result.REMARK);
      });
    }
  };

  const get_name = () => {
    let name =
      editRow.AUSE_NAME == null || editRow.AUSE_NAME == ""
        ? ""
        : editRow.AUSE_NAME;
    masterHookForm.setValue("editRow.REMARK", remark + name);
  };

  return (
    <>
      <MLayout
        title={`2.7 用途別科目維護(IFAA070F)`}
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
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">年度</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              {/* <Input
                value={AUSE_YEAR}
                setValue={setAUSE_YEAR}
                type="text"
                disabled={true}
              /> */}
              <DropDown
                value={AUSE_YEAR}
                setValue={setAUSE_YEAR}
                onChange={() => GET_QL_FUND()}
                data={opData.QL_AUSE_YEAR}
                disabled={true}
              />
            </div>
            <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4">
              <Input
                value={AUSE_CMP}
                setValue={setAUSE_CMP}
                type="text"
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
              name="editRow.AUSE_YEAR"
              rules={{
                required: { value: true, message: "【年度】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      {" "}
                      年度
                    </label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
                    <DropDown
                      value={value}
                      onChange={() => GET_DL_FUND()}
                      setValue={onChange}
                      data={opData.DL_AUSE_YEAR}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <Controller
            control={masterHookForm.control}
            name="editRow.AUSE_CMP"
            rules={{
              required: { value: true, message: "!" },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <ErrorIcon error={error} />
                  <label className={`control-label required-label`}>單位</label>
                </div>
                <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4">
                  <DropDown
                    value={value}
                    setValue={onChange}
                    data={opData.DL_AUSE_CMP}
                    disabled={status == KsiEnum.status.edit}
                  />
                </div>
              </div>
            )}
          />
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.AUSE_CODE"
              rules={{
                required: { value: true, message: "【科目代碼】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      科目代碼
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      onChange={() => get_acc()}
                      setValue={onChange}
                      type="text"
                      isNumberText={true}
                      disabled={status == KsiEnum.status.edit}
                      maxLength={4}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.AUSE_NAME"
              rules={{
                required: { value: true, message: "【科目名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label required-label">
                      {" "}
                      科目名稱
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4">
                    <Input
                      value={value ?? ""}
                      onChange={() => get_name()}
                      setValue={onChange}
                      type="text"
                      maxLength={60}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1 ">
            <Controller
              control={masterHookForm.control}
              name="editRow.REMARK"
              rules={{
                required: {
                  value: false,
                  message: "【科目組合名稱】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title ">
                    <label className="control-label  ">科目組合名稱</label>
                  </div>
                  <div className="col-span-6 sm:col-span-4 md:col-span-6 lg:col-span-6 xl:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled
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
              name="searchData.AUSE_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label `}>年度</label>
                  </div>
                  <div className=" col-span-2 sm:col-span-1 md:col-span-2 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      onChange={() => GET_QL_FUND()}
                      setValue={onChange}
                      data={opData.QL_AUSE_YEAR}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AUSE_CMP"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3  control-title pr-4">
                    <label className={`control-label `}>單位</label>
                  </div>
                  <div className="col-span-7 sm:col-span-4 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_AUSE_CMP}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AUSE_CODE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3  control-title pr-4">
                    <label className={`control-label `}>科目代碼</label>
                  </div>
                  <div className=" col-span-7 sm:col-span-5 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <Input value={value} setValue={onChange} />
                  </div>
                </div>
              )}
            />
          </div>
        </MLayout.panelSearch>
        <PartialLayout.partialPanelPrint>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AUSE_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label `}>年度</label>
                  </div>
                  <div className=" col-span-2 sm:col-span-1 md:col-span-2 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      onChange={() => GET_QL_FUND()}
                      setValue={onChange}
                      data={opData.QL_AUSE_YEAR}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AUSE_CMP"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3  control-title pr-4">
                    <label className={`control-label `}>單位</label>
                  </div>
                  <div className="col-span-7 sm:col-span-4 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_AUSE_CMP}
                    />
                  </div>
                </div>
              )}
            />
          </div>
        </PartialLayout.partialPanelPrint>
      </MLayout>
    </>
  );
};

export default Index;
