/**
 * 程式名稱：9.1.5 資本支出計畫代碼維護
 * 系統代號：IFAA050F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useEffect } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { doQuOther, doRefreshOpData } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown";
import { isEmpty } from "../../Common/Function";

//「種類」下拉內容
const items1 = [];
items1.push({
  DESC: "0.專案計畫",
  KEY: "0",
  icon: null,
});
items1.push({
  DESC: "1.一般建築及設備計畫",
  KEY: "1",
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
  const progNo = "IFAA050F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "ACAPITAL_SYEAR",
      width: "100px",
      header: "起始年度",
    },
    {
      field: "ACAPITAL_EYEAR",
      width: "100px",
      header: "截止年度",
    },
    {
      field: "ACAPITAL_CODE1_NM",
      width: "120px",
      header: "計畫類型",
    },
    {
      field: "ACAPITAL_CODE",
      width: "120px",
      header: "計畫代碼",
    },
    {
      field: "ACAPITAL_NAME",
      width: "250px",
      header: "計畫名稱",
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
  // (選) 廣播事件取得Status最新數值
  const statusRef = useState(KsiEnum.status.browse);
  const setStatusRef = (value) => {
    statusRef.current = value;
  };
  // (選) 目前tableRowData (目前這頁的grid陣列資料 不共享Mlayout裡的rowdata)  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (選) 目前選中的RowData (該筆資料object 不共享Mlayout裡的selection)  set方法必須傳入MLayout setSelection props
  const [selection, setSelection] = useState({});
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.getValues("searchData");
  const [YEAR, setYEAR] = useState("");
  const [FUND, setFUND] = useState("");
  const [FUND_NM, setFUND_NM] = useState("");
  const [isACAPITAL_LEVEL1, setisACAPITAL_LEVEL1] = useState(false);
  const [isACAPITAL_LEVEL2, setisACAPITAL_LEVEL2] = useState(true);
  const [isACAPITAL_LEVEL3, setisACAPITAL_LEVEL3] = useState(true);
  const [isACAPITAL_NAME2, setisACAPITAL_NAME2] = useState(true);
  const [ACAPITAL_NAME, setACAPITAL_NAME] = useState("");

  useEffect(() => {
    if (status == KsiEnum.status.edit) {
      setisACAPITAL_LEVEL1(false);
      setisACAPITAL_LEVEL2(true);
      setisACAPITAL_LEVEL3(true);
      setisACAPITAL_NAME2(true);
    }
  }, [status]);

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //查詢條件顯示
      setYEAR(a_arg.searchData.ACAPITAL_YEAR);
      //更新顯示年度單位
      setFUND_NM(
        a_arg.opData.QL_ACAPITAL_FUND.filter(
          (item) => item.KEY === a_arg.searchData.ACAPITAL_FUND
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
      setYEAR(searchData.ACAPITAL_YEAR);
      //更新顯示年度單位
      setFUND_NM(
        opData.QL_ACAPITAL_FUND.filter(
          (item) => item.KEY === searchData.ACAPITAL_FUND
        )[0].DESC
      );

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
    },
    scrolled: (a_arg) => {
      if (status === KsiEnum.status.browse) {
        if (
          a_arg["ACAPITAL_CODE_2"] == null ||
          a_arg["ACAPITAL_CODE_2"] == ""
        ) {
          //預設帶入第一筆
          CLEAN_ACAPITAL_LEVEL();
        } else if (
          a_arg["ACAPITAL_CODE_3"] == null ||
          a_arg["ACAPITAL_CODE_3"] == ""
        ) {
          masterHookForm.setValue(
            "editRow.ACAPITAL_YEAR",
            a_arg["ACAPITAL_YEAR"]
          );
          masterHookForm.setValue(
            "editRow.ACAPITAL_FUND",
            a_arg["ACAPITAL_FUND"]
          );
          masterHookForm.setValue(
            "editRow.ACAPITAL_SYEAR",
            a_arg["ACAPITAL_SYEAR"]
          );
          masterHookForm.setValue(
            "editRow.ACAPITAL_EYEAR",
            a_arg["ACAPITAL_EYEAR"]
          );
          masterHookForm.setValue(
            "editRow.ACAPITAL_CODE1",
            a_arg["ACAPITAL_CODE1"]
          );
          masterHookForm.setValue(
            "editRow.ACAPITAL_CODE_1",
            a_arg["ACAPITAL_CODE_1"]
          );

          GET_ACAPITAL_NAME_1();
        } else {
          setisACAPITAL_LEVEL1(true);
          setisACAPITAL_LEVEL2(true);
          setisACAPITAL_LEVEL3(true);
          setisACAPITAL_NAME2(false);
        }
      }
    },
    inserted: () => {
      masterHookForm.setValue("editRow.ACAPITAL_YEAR", searchData.N_YEAR);
      masterHookForm.setValue("editRow.ACAPITAL_FUND", searchData.N_FUND);
      masterHookForm.setValue("editRow.ACAPITAL_CODE1", "0"); //專案計畫
      masterHookForm.setValue("editRow.ACAPITAL_CODE_1", "");
      masterHookForm.setValue("editRow.ACAPITAL_CODE_2", "");
      masterHookForm.setValue("editRow.ACAPITAL_CODE_3", "");
      masterHookForm.setValue("editRow.ACAPITAL_NAME_1", "");
      masterHookForm.setValue("editRow.ACAPITAL_NAME_2", "");
      masterHookForm.setValue("editRow.ACAPITAL_SYEAR", searchData.N_YEAR);
      masterHookForm.setValue("editRow.ACAPITAL_EYEAR", searchData.N_YEAR);
      //預設開啟第一層
      setisACAPITAL_LEVEL1(false);
      setisACAPITAL_LEVEL2(true);
      setisACAPITAL_LEVEL3(true);
      setisACAPITAL_NAME2(true);
    },
    posting: (a_arg) => {
      alert(editRow.ACAPITAL_NAME);
      let year = masterHookForm.getValues("editRow.ACAPITAL_YEAR");
      let syear = masterHookForm.getValues("editRow.ACAPITAL_SYEAR");
      let eyear = masterHookForm.getValues("editRow.ACAPITAL_EYEAR");
      let fund = masterHookForm.getValues("editRow.ACAPITAL_FUND");
      let code = masterHookForm.getValues("editRow.ACAPITAL_CODE");
      let code1 = masterHookForm.getValues("editRow.ACAPITAL_CODE1");
      let code_1 = masterHookForm.getValues("editRow.ACAPITAL_CODE_1");
      let code_2 = masterHookForm.getValues("editRow.ACAPITAL_CODE_2");
      let code_3 = masterHookForm.getValues("editRow.ACAPITAL_CODE_3");
      let name = masterHookForm.getValues("editRow.ACAPITAL_NAME");
      let name_1 = masterHookForm.getValues("editRow.ACAPITAL_NAME_1");
      let name_2 = masterHookForm.getValues("editRow.ACAPITAL_NAME_2");
      let MSG = "";
      if (year.length != 3) {
        MSG = MSG + "年度須為三碼";
      }
      if (syear.length != 3) {
        MSG = MSG + "計畫起始年度須為三碼";
      }
      if (eyear.length != 3) {
        MSG = MSG + "計畫截止年度須為三碼";
      }
      if (fund == null || fund == "") {
        MSG = MSG + "請選擇單位";
      }
      if (code1.length == null || code1 == "") {
        MSG = MSG + "請選擇計畫類型";
      }
      if (code_1.length == null || code_1.length != 2) {
        MSG = MSG + "計畫代碼須等於二碼";
      }
      if (name_1 == null || name_1 == "") {
        MSG = MSG + "請輸入計畫名稱";
      }
      if (!isACAPITAL_LEVEL2) {
        if (code_2.length == null || code_2.length != 3) {
          MSG = MSG + "分支計畫代碼須等於三碼";
        }
        if (name_2 == null || name_2 == "") {
          MSG = MSG + "請輸入分支計畫名稱";
        }
      }
      if (!isACAPITAL_LEVEL3) {
        if (code_3.length == null || code_3.length != 3) {
          MSG = MSG + "分支計畫代碼須等於三碼";
        }
        if (name_2 == null || name_2 == "") {
          MSG = MSG + "請輸入分支計畫名稱";
        }
      }
      if (MSG != "") {
        a_arg.message = MSG;
        a_arg.cancel = true;
      }
      code = code_1 + code_2 + code_3;
      name = isACAPITAL_LEVEL1 ? name_2 : name_1;
      masterHookForm.setValue("editRow.ACAPITAL_CODE", code);
      //masterHookForm.setValue("editRow.ACAPITAL_NAME", name);
      setACAPITAL_NAME(name);
    },
    posted_error: () => {},
    deleting: () => {},
  };

  //編輯欄位 年度單位連動
  const GET_DL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["ACAPITAL_YEAR"] = editRow.ACAPITAL_YEAR;
    doQuOther(progNo, l_delta).then((result) => {
      opData.DL_ACAPITAL_FUND = result.GET_FUND;
      //判斷下拉是否有資料、原選取值是否還可選
      if (
        opData.DL_ACAPITAL_FUND != "" &&
        opData.DL_ACAPITAL_FUND.filter(
          (item) => (item.KEY === editRow.ACAPITAL_FUND[0]) == null
        )
      ) {
        //預設帶入第一筆
        masterHookForm.setValue(
          "editRow.ACAPITAL_FUND",
          opData.DL_ACAPITAL_FUND[0].KEY
        );
      } else if (editRow.ACAPITAL_FUND == null) {
        masterHookForm.setValue(
          "editRow.ACAPITAL_FUND",
          opData.DL_ACAPITAL_FUND[0].KEY
        );
      }
    });
  };

  //查詢欄位 年度單位連動
  const GET_QL_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["ACAPITAL_YEAR"] = editRow.ACAPITAL_YEAR;
    doQuOther(progNo, l_delta).then((result) => {
      opData.QL_ACAPITAL_FUND = result.GET_FUND;
      // 判斷下拉是否有資料、原選取值是否還可選
      if (
        opData.QL_ACAPITAL_FUND != "" &&
        opData.QL_ACAPITAL_FUND.filter(
          (item) => (item.KEY === searchData.ACAPITAL_FUND[0]) == null
        )
      ) {
        //預設帶入第一筆
        masterHookForm.setValue(
          searchData.ACAPITAL_FUND,
          opData.QL_ACAPITAL_FUND[0].KEY
        );
      } else if (searchData.ACAPITAL_FUND == null) {
        masterHookForm.setValue(
          (searchData.ACAPITAL_FUND, opData.QL_ACAPITAL_FUND[0].KEY)
        );
      }
    });
  };

  //將計畫層級回到初始狀態
  const Chg_ACAPITAL_NAME_1 = () => {
    if (isACAPITAL_LEVEL1) {
      masterHookForm.setValue(
        "editRow.ACAPITAL_NAME",
        masterHookForm.getValues("editRow.ACAPITAL_NAME_2")
      );
    } else {
      masterHookForm.setValue(
        "editRow.ACAPITAL_NAME",
        masterHookForm.getValues("editRow.ACAPITAL_NAME_1")
      );
    }
  };
  //將計畫層級回到初始狀態
  const CLEAN_ACAPITAL_LEVEL = () => {
    masterHookForm.setValue("editRow.ACAPITAL_CODE_2", "");
    masterHookForm.setValue("editRow.ACAPITAL_CODE_3", "");
    masterHookForm.setValue("editRow.ACAPITAL_NAME_2", "");
    setisACAPITAL_LEVEL1(false);
    setisACAPITAL_LEVEL2(true);
    setisACAPITAL_LEVEL3(true);
    setisACAPITAL_NAME2(true);
  };

  //編輯欄位 計畫代碼取得計畫名稱
  const GET_ACAPITAL_NAME_1 = () => {
    //所有欄位都要有資料,若有空白就不執行
    if (
      isEmpty(editRow.ACAPITAL_SYEAR) ||
      isEmpty(editRow.ACAPITAL_EYEAR) ||
      isEmpty(editRow.ACAPITAL_CODE1) ||
      isEmpty(editRow.ACAPITAL_CODE_1)
    ) {
      CLEAN_ACAPITAL_LEVEL();
      return;
    }

    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_ACAPITAL_NAME_1"; //指定那一個查詢
    l_delta.oldRow["ACAPITAL_YEAR"] = editRow.ACAPITAL_YEAR;
    l_delta.oldRow["ACAPITAL_FUND"] = editRow.ACAPITAL_FUND;
    l_delta.oldRow["ACAPITAL_CODE_1"] = editRow.ACAPITAL_CODE_1;
    doQuOther(progNo, l_delta).then((result) => {
      //如果查不到名稱,代表無此計畫,開啟第一層,反之帶入名稱,開啟第二層
      if (result.ACAPITAL_NAME == "") {
        CLEAN_ACAPITAL_LEVEL();
      } else if (status == KsiEnum.status.edit) {
        //編輯狀態,只有名稱可以修改
        setisACAPITAL_LEVEL1(true);
        setisACAPITAL_LEVEL2(true);
        setisACAPITAL_LEVEL3(true);
        setisACAPITAL_NAME2(false);
        masterHookForm.setValue(
          "editRow.ACAPITAL_NAME_1",
          result.ACAPITAL_NAME
        );
      } else {
        setisACAPITAL_LEVEL1(true);
        setisACAPITAL_LEVEL2(false);
        setisACAPITAL_LEVEL3(true);
        setisACAPITAL_NAME2(false);
        masterHookForm.setValue(
          "editRow.ACAPITAL_NAME_1",
          result.ACAPITAL_NAME
        );
      }
    });
  };

  //編輯欄位 傳入第二層分支計畫代碼,若存在則開啟第三層
  const CHECK_ACAPITAL_LEVEL2 = () => {
    //所有欄位都要有資料,若有空白就不執行
    if (
      isEmpty(editRow.ACAPITAL_SYEAR) ||
      isEmpty(editRow.ACAPITAL_EYEAR) ||
      isEmpty(editRow.ACAPITAL_CODE1) ||
      isEmpty(editRow.ACAPITAL_CODE_1) ||
      isEmpty(editRow.ACAPITAL_CODE_2)
    ) {
      return;
    }
    let l_delta = newDeltaQuOther();
    l_delta.name = "CHECK_ACAPITAL_LEVEL2"; //指定那一個查詢
    l_delta.oldRow["ACAPITAL_YEAR"] = editRow.ACAPITAL_YEAR;
    l_delta.oldRow["ACAPITAL_FUND"] = editRow.ACAPITAL_FUND;
    l_delta.oldRow["ACAPITAL_CODE_1"] =
      editRow.ACAPITAL_CODE_1 + editRow.ACAPITAL_CODE_2;
    doQuOther(progNo, l_delta).then((result) => {
      //如果查不到名稱,代表無此分支計畫,狀態不變,若有則開啟第三層
      if (result.ACAPITAL_NAME != "") {
        setisACAPITAL_LEVEL1(true);
        setisACAPITAL_LEVEL2(false);
        setisACAPITAL_LEVEL3(false);
        setisACAPITAL_NAME2(false);
      } else {
        masterHookForm.setValue("editRow.ACAPITAL_CODE_3", "");
        setisACAPITAL_LEVEL1(true);
        setisACAPITAL_LEVEL2(false);
        setisACAPITAL_LEVEL3(true);
        setisACAPITAL_NAME2(false);
      }
    });
  };

  return (
    <>
      <MLayout
        title={`9.1.5 資本支出計畫維護(IFAA050F)`}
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
        setStatusRef={setStatusRef}
      >
        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">年度</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={YEAR}
                setValue={setYEAR}
                type="text"
                placeholder="年度"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={FUND_NM}
                setValue={setFUND_NM}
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
              name="editRow.ACAPITAL_YEAR"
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
                      onChange={() => {
                        GET_DL_FUND();
                        GET_ACAPITAL_NAME_1();
                      }}
                      data={opData.DL_ACAPITAL_YEAR}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.ACAPITAL_FUND"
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
                      onChange={() => GET_ACAPITAL_NAME_1()}
                      data={opData.DL_ACAPITAL_FUND}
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
              name="editRow.ACAPITAL_SYEAR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label required-label">
                      計畫起始年度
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
            <Controller
              control={masterHookForm.control}
              name="editRow.ACAPITAL_EYEAR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label  required-label">
                      計畫截止年度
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
            <Controller
              control={masterHookForm.control}
              name="editRow.ACAPITAL_CODE1"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label required-label ">
                      計畫類型
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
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
              name="editRow.ACAPITAL_CODE_1"
              rules={{
                required: { value: true, message: "【計畫代碼】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      計畫代碼
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => GET_ACAPITAL_NAME_1()}
                      type="text"
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.ACAPITAL_NAME_1"
              rules={{
                required: { value: false, message: "【計畫名稱】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <label className="control-label">計畫名稱</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => Chg_ACAPITAL_NAME_1()}
                      type="text"
                      disabled={isACAPITAL_LEVEL1}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ACAPITAL_CODE_2"
              rules={{
                required: {
                  value: false,
                  message: "【分支計畫代碼】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label">分支計畫代碼</label>
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-1 xl:col-span-1 flex items-center ">
                    <>
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        onChange={() => CHECK_ACAPITAL_LEVEL2()}
                        type="number"
                        disabled={isACAPITAL_LEVEL2}
                      />
                      <span className="mx-1"> - </span>
                    </>
                  </div>
                </>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="editRow.ACAPITAL_CODE_3"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-1 xl:col-span-1 flex items-center ">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="number"
                      disabled={isACAPITAL_LEVEL3}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.ACAPITAL_NAME_2"
              rules={{
                required: {
                  value: false,
                  message: "【分支計畫名稱】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label  ">分支計畫名稱</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => Chg_ACAPITAL_NAME_1()}
                      type="text"
                      disabled={isACAPITAL_NAME2}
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
              name="searchData.ACAPITAL_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label`}>年度</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_QL_FUND}
                      data={opData.DL_ACAPITAL_YEAR}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.ACAPITAL_FUND"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label `}> 單位</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_ACAPITAL_FUND}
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
