/**
 * 程式名稱：9.1.9 常用科目設定維護
 * 系統代號：IFAA090F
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

const Index = () => {
  //「種類」下拉內容
  const items1 = [];
  items1.push({
    DESC: "1.收支科目",
    KEY: "1",
    icon: null,
  });
  items1.push({
    DESC: "2.平衡表科目",
    KEY: "2",
    icon: null,
  });

  //說明
  // 1. api路徑設定目前在 "src/Common/Const.js  調整BASEURL "
  // 2. 編輯頁 及 搜尋頁 是使用 react hook form  (https://react-hook-form.com/)
  //    用原生原件可以不用Controller 這部分可以自行查詢 react hook form 的使用方法
  // 3. 要操作 編輯 或 查詢欄位 使用  react hook form =>
  //    取資料 => getValues("editRow") 可以取到整個物件  ,  設定資料 =>  setValue("searchData") or reset() 可以reset formstate (詳細請參考官方文件)
  // 4. btnTypes 因為之前定義在MVC index Action 所以目前先自己傳入 數字比照後端 NavBtn Enum
  // 5. 有些元件因配合 國興前端的操作 及 後端API 資料屬性 所以程式有做些微調整

  //(必要)  1. axios 會使用 (/api/api${progNo}/init)  程式代碼 傳入Mlayout元件
  const progNo = "IFAA090F";

  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "CODE_NAME",
      width: "300px",
      header: "會計科目",
    },
    {
      field: "USE_NAME",
      width: "300px",
      header: "用途別",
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
  const [FUND_NM, setFUND_NM] = useState("");
  const [ID, setID] = useState("");
  const [eValue, setEValue] = useState([]);
  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //查詢條件顯示
      setYEAR(a_arg.searchData.ASET_YEAR);
      //更新顯示年度單位
      setFUND_NM(
        a_arg.opData.QL_ASET_CMP.filter(
          (item) => item.KEY === a_arg.searchData.ASET_CMP
        )[0].DESC
      );
      //更新顯示科目種類
      setID(
        items1.filter((item) => item.KEY === a_arg.searchData.ASET_ID)[0].DESC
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
      setYEAR(searchData.ASET_YEAR);
      //更新顯示年度單位
      setFUND_NM(
        opData.QL_ASET_CMP.filter((item) => item.KEY === searchData.ASET_CMP)[0]
          .DESC
      );
      //更新顯示科目種類
      setID(items1.filter((item) => item.KEY === searchData.ASET_ID)[0].DESC);

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
    },
    inserted: () => {
      masterHookForm.setValue("editRow.ASET_YEAR", searchData.ASET_YEAR);
      masterHookForm.setValue("editRow.ASET_CMP", searchData.ASET_CMP);
      //masterHookForm.setValue("editRow.ASET_ID", searchData.ASET_ID);
      masterHookForm.setValue("editRow.ASET_USE", "");
      masterHookForm.setValue("editRow.ASET_FLAG1", "");
      masterHookForm.setValue("editRow.ASET_FLAG2", "");
    },
    posted: (a_arg) => {
      if (a_arg.newRow.ASET_CODE !== "" && a_arg.newRow.ASET_USE !== "") {
        a_arg.newRow.ASET_CODE = editRow.ASET_CODE;
        a_arg.newRow.ASET_USE = editRow.ASET_USE;
      }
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

  //編輯欄位 年度單位連動
  const GET_DL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["ASET_YEAR"] = editRow.ASET_YEAR;
    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_ASET_CMP: result.GET_FUND,
        };

        return newData;
      });

      //判斷下拉是否有資料、原選取值是否還可選
      if (opData.DL_ASET_CMP != "" && opData.DL_ASET_CMP != null) {
        //預設帶入第一筆
        masterHookForm.setValue("editRow.ASET_CMP", opData.DL_ASET_CMP[0].KEY);
      }
    });
  };
  //查詢欄位 年度單位連動
  const GET_QL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["ASET_YEAR"] = searchData.ASET_YEAR;
    /*l_delta.oldRow["ASET_YEAR"] = searchHookForm.getValues(
    "searchData.ASET_YEAR"
  );*/
    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          QL_ASET_CMP: result.GET_FUND,
        };

        return newData;
      });

      // 判斷下拉是否有資料、原選取值是否還可選
      if (opData.QL_ASET_CMP != "" && opData.QL_ASET_CMP != null) {
        //預設帶入第一筆
        searchHookForm.setValue(
          "searchData.ASET_CMP",
          opData.QL_ASET_CMP[0].KEY
        );
      }
    });
  };
  //編輯欄位 年度、單位連動會計科目
  const GET_DL_CODE = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_ASET_CODE";
    l_delta.oldRow["ASET_YEAR"] = editRow.ASET_YEAR;
    l_delta.oldRow["ASET_CMP"] = editRow.ASET_CMP;
    l_delta.oldRow["ASET_ID"] = editRow.ASET_ID;
    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_ASET_CODE: result.GET_ASET_CODE,
        };
        return newData;
      });

      // 判斷下拉是否有資料、原選取值是否還可選
      if (opData.DL_ASET_CODE != "" && opData.DL_ASET_CODE != null) {
        //預設帶入第一筆
        // masterHookForm.setValue(
        //   "editRow.ASET_CODE",
        //   opData.DL_ASET_CODE[0].KEY
        // );
      }
    });
  };

  //編輯欄位 年度、單位連動用途別科目
  const GET_DL_USE = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_ASET_USE";
    l_delta.oldRow["ASET_YEAR"] = editRow.ASET_YEAR;
    l_delta.oldRow["ASET_CMP"] = editRow.ASET_CMP;
    l_delta.oldRow["ASET_CODE"] = editRow.ASET_CODE;
    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_ASET_USE: result.GET_ASET_USE,
        };
        return newData;
      });

      // 判斷下拉是否有資料、原選取值是否還可選
      if (opData.DL_ASET_USE != "" && opData.DL_ASET_USE != null) {
        //預設帶入第一筆
        // masterHookForm.setValue(
        //   "editRow.AMSET_USE",
        //   opData.DL_AMSET_USE[0].KEY
        // );
      }
    });
  };

  return (
    <>
      <MLayout
        title={`2.9 常用科目設定維護(IFAA090F)`}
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
                data={opData.QL_ASET_YEAR ?? []}
                disabled
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-4">
              <Input
                value={FUND_NM}
                setValue={setFUND_NM}
                type="text"
                placeholder="單位"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">科目種類</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-2">
              <Input
                value={ID}
                setValue={setID}
                type="text"
                placeholder="科目種類"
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
              name="editRow.ASET_YEAR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label required-label">年度</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_DL_FUND()}
                      data={opData.DL_ASET_YEAR}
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
              name="editRow.ASET_CMP"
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
                      data={opData.DL_ASET_CMP}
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
              name="editRow.ASET_ID"
              rules={{
                required: { value: true, message: "【科目種類】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      科目種類
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_DL_CODE()}
                      data={items1}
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
              name="editRow.ASET_CODE"
              rules={{
                required: { value: true, message: "【會計科目】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className={`control-label required-label`}>
                      會計科目
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_DL_USE()}
                      data={opData.DL_ASET_CODE}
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
              name="editRow.ASET_USE"
              rules={{
                required: {
                  value: false,
                  message: "【用途別】不可空白!",
                },
              }}
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label">用途別</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_ASET_USE}
                      disabled={status === KsiEnum.status.edit}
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
              name="searchData.ASET_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label `}>年度</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-3 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => {
                        GET_QL_FUND();
                      }}
                      data={opData.QL_ASET_YEAR}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.ASET_CMP"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label `}>單位</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-8">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_ASET_CMP}
                    />
                  </div>
                </div>
              )}
            />

            <div className=" w-[200px] md:w-[500px]">
              <Controller
                control={searchHookForm.control}
                name="searchData.ASET_ID"
                render={({ field: { onChange, value } }) => (
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                      <label className={`control-label`}>科目種類</label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-7 xl:col-span-4">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={items1}
                      />
                    </div>
                  </div>
                )}
              />
            </div>
          </div>
        </MLayout.panelSearch>
      </MLayout>
    </>
  );
};

export default Index;
