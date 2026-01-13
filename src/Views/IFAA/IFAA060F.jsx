/**
 * 程式名稱：9.1.6 會計科目代碼維護（查詢及列印）
 * 系統代號：IFAA060F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import { useEffect } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { doQuOther, doRefreshOpData } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import { Checkbox } from "../../Component/Checkbox";
import DropDown from "../../Component/DropDown";
import { PartialLayout } from "../../Layout/layout_component";

const Index = () => {
  //「種類」下拉內容
  const items01 = [];
  items01.push({
    DESC: "1.收支科目",
    KEY: "1",
    icon: null,
  });
  items01.push({
    DESC: "2.餘絀撥補項目",
    KEY: "3",
    icon: null,
  });
  items01.push({
    DESC: "3.現金流量項目",
    KEY: "4",
    icon: null,
  });
  items01.push({
    DESC: "4.平衡表科目",
    KEY: "2",
    icon: null,
  });

  const items02 = [];
  items02.push({
    DESC: "0.虛帳戶",
    KEY: "0",
    icon: null,
  });
  items02.push({
    DESC: "1.實帳戶",
    KEY: "1",
    icon: null,
  });

  const items03 = [];
  items03.push({
    DESC: "0.一般科目",
    KEY: "0",
    icon: null,
  });
  items03.push({
    DESC: "1.備註科目",
    KEY: "1",
    icon: null,
  });

  const items04 = [];
  items04.push({
    DESC: "A.資產",
    KEY: "A",
    icon: null,
  });
  items04.push({
    DESC: "B.負債與淨值",
    KEY: "B",
    icon: null,
  });
  const items05 = [];
  items05.push({
    DESC: "D.借",
    KEY: "D",
    icon: null,
  });
  items05.push({
    DESC: "C.貸",
    KEY: "C",
    icon: null,
  });

  const items06 = [];
  items06.push({
    DESC: "1.印刷出版品",
    KEY: "1",
    icon: null,
  });
  items06.push({
    DESC: "2.製成品 ",
    KEY: "2",
    icon: null,
  });
  items06.push({
    DESC: "3.農林漁牧產品",
    KEY: "3",
    icon: null,
  });
  items06.push({
    DESC: "4.不設定歸屬",
    KEY: "4",
    icon: null,
  });
  const items07 = [];
  items07.push({
    DESC: "01",
    KEY: "01",
    icon: null,
  });
  items07.push({
    DESC: "02",
    KEY: "02",
    icon: null,
  });
  items07.push({
    DESC: "03",
    KEY: "03",
    icon: null,
  });
  items07.push({
    DESC: "04",
    KEY: "04",
    icon: null,
  });
  items07.push({
    DESC: "05",
    KEY: "05",
    icon: null,
  });
  items07.push({
    DESC: "06",
    KEY: "06",
    icon: null,
  });
  items07.push({
    DESC: "07",
    KEY: "07",
    icon: null,
  });
  items07.push({
    DESC: "08",
    KEY: "08",
    icon: null,
  });
  items07.push({
    DESC: "09",
    KEY: "09",
    icon: null,
  });
  const items08 = [];
  items08.push({
    DESC: "1.收入",
    KEY: "1",
    icon: null,
  });
  items08.push({
    DESC: "2.支出",
    KEY: "2",
    icon: null,
  });

  //這裡是抓搜尋值
  const [reportType, setReportType] = useState("1"); // 初始報表類行為 "空"
  const [selectedItem, setSelectedItem] = useState(
    // 找到選單值 綁定reportType
    items01.find((item) => item.KEY === reportType)
  );
  // 當報表類型變化時，更新所選項
  useEffect(() => {
    setSelectedItem(items01.find((item) => item.KEY === reportType));
  }, [reportType]);
  const getColumnDefs = () => {
    if (reportType === "1" || reportType === "2") {
      return columnDefs1And2;
    } else if (reportType === "3" || reportType === "4") {
      return columnDefs3And4;
    } else {
      // 如果 reportType 不是以上列出的值，则返回一个默认的列定义
      return defaultColumnDefs;
    }
  };
  //說明
  // 1. api路徑設定目前在 "src/Common/Const.js  調整BASEURL "
  // 2. 編輯頁 及 搜尋頁 是使用 react hook form  (https://react-hook-form.com/)
  //    用原生原件可以不用Controller 這部分可以自行查詢 react hook form 的使用方法
  // 3. 要操作 編輯 或 查詢欄位 使用  react hook form =>
  //    取資料 => getValues("editRow") 可以取到整個物件  ,  設定資料 =>  setValue("searchData") or reset() 可以reset formstate (詳細請參考官方文件)
  // 4. btnTypes 因為之前定義在MVC index Action 所以目前先自己傳入 數字比照後端 NavBtn Enum
  // 5. 有些元件因配合 國興前端的操作 及 後端API 資料屬性 所以程式有做些微調整

  //(必要)  1. axios 會使用 (/api/api${progNo}/init)  程式代碼 傳入Mlayout元件
  const progNo = "IFAA060F";

  // 定义 columnDefs1 和 columnDefs4
  const columnDefs1And2 = [
    {
      field: "NAME",
      width: "130px",
      header: "科目種類",
    },
    {
      field: "AACCT_CODE",
      width: "150px",
      header: "科目代碼",
    },
    {
      field: "AACCT_NAME",
      width: "350px",
      header: "科目名稱",
    },
    {
      field: "AACCT_CD",
      width: "100px",
      header: "借貸别",
    },
  ];

  // 定义 columnDefs2 和 columnDefs3
  const columnDefs3And4 = [
    {
      field: "NAME",
      width: "130px",
      header: "科目種類",
    },
    {
      field: "AACCT_CODE",
      width: "150px",
      header: "科目代碼",
    },
    {
      field: "AACCT_NAME",
      width: "350px",
      header: "科目名稱",
    },
  ];
  const columnDefs = getColumnDefs();
  const defaultColumnDefs = [];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印 15
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11];
  //(必要)  4. panelMaster hookform 傳入Mlayout元件
  const masterHookForm = useForm();
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();
  // const displayHookForm = useForm();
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
  const [AACCT_YEAR, setAACCT_YEAR] = useState("");
  const [AACCT_CMP, setAACCT_CMP] = useState("");
  const [AACCT_ID, setAACCT_ID] = useState("");
  const [AACCT_LEVEL, setAACCT_LEVEL] = useState("");

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //顯示預設年度單位
      setAACCT_YEAR(a_arg.searchData.AACCT_YEAR);
      setAACCT_CMP(
        a_arg.opData.DL_ACORE_FUND.filter(
          (item) => item.KEY === a_arg.searchData.AACCT_CMP
        )[0].DESC
      );
      setAACCT_ID(
        items01.filter((item) => item.KEY === a_arg.searchData.AACCT_ID)[0].DESC
      );
      setAACCT_LEVEL(
        items07.filter((item) => item.KEY === a_arg.editRowData.AACCT_LEVEL)[2]
          .KEY
      );
      console.log(AACCT_LEVEL);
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
      if (a_arg.masterData.length == 0) {
        swal.fire({
          title: "輸入範圍內查不到相符合資料，請查明後繼續",
          text: "",
          icon: "",
        });
      }
      //更新顯示單位
      setAACCT_YEAR(searchData.AACCT_YEAR);
      setAACCT_CMP(
        opData.DL_ACORE_FUND.filter(
          (item) => item.KEY === searchData.AACCT_CMP
        )[0].DESC
      );
      setAACCT_ID(
        items01.filter((item) => item.KEY === searchData.AACCT_ID)[0].DESC
      );
    },
    inserted: () => {
      masterHookForm.setValue("editRow.AACCT_ID", searchData.AACCT_ID);
      masterHookForm.setValue("editRow.AACCT_CD", "C");
      masterHookForm.setValue("editRow.AACCT_YEAR", searchData.AACCT_YEAR);
      masterHookForm.setValue("editRow.AACCT_CMP", searchData.AACCT_CMP);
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

  //年度→單位下拉(編輯)
  const DL_ACORE_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["AACCT_YEAR"] = editRow.AACCT_YEAR;
    doQuOther(progNo, l_delta).then((result) => {
      opData.DL_ACORE_FUND = result.GET_FUND;
      // 判斷下拉是否有資料
      if (opData.DL_ACORE_FUND != null && opData.DL_ACORE_FUND != "") {
        // 假設原本有資料但在下拉找不到符合的就預設帶入第一筆
        masterHookForm.setValue(
          "editRow.AACCT_CMP",
          opData.DL_ACORE_FUND[0].KEY
        );
      }
    });
  };

  //年度→單位下拉(查詢)
  const QL_ACORE_FUND = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["AACCT_YEAR"] = searchData.AACCT_YEAR;
    doQuOther(progNo, l_delta)
      .then((result) => {
        const updatedOpData = { ...opData, QL_ACORE_FUND: result.GET_FUND };
        setOpData(updatedOpData);
        if (
          updatedOpData.QL_ACORE_FUND != "" &&
          !updatedOpData.QL_ACORE_FUND.filter(
            (item) => (item.KEY === searchData.ACORE_FUND) == null
          )
        ) {
          //預設帶入第一筆
          searchHookForm.setValue(
            "searchData.AACCT_CMP",
            updatedOpData.QL_ACORE_FUND[0].KEY
          );
        }
        searchHookForm.trigger("searchData.ACORE_FUND");
      })
      .catch((error) => {
        console.log(error);
      });
  };
  var remark = "";

  //取得會科階層名稱
  const get_acc = () => {
    if (editRow.AACCT_YEAR.length != 0 && editRow.AACCT_CODE.length <= 10) {
      var l_delta = newDeltaQuOther();
      l_delta.name = "GET_ACC"; //指定那一個查詢
      l_delta.oldRow.AACCT_CODE = editRow.AACCT_CODE;
      l_delta.oldRow.AACCT_YEAR = editRow.AACCT_YEAR;
      // l_delta.oldRow.AACCT_ID = "AACCT_ID";
      l_delta.oldRow.AACCT_CMP = editRow.AACCT_CMP;
      doQuOther(l_delta).then(function (result) {
        editRow.REMARK = result.REMARK;
        remark = result.REMARK;
      });
    }
  };

  const get_name = () => {
    let name =
      editRow.AACCT_NAME == null || editRow.AACCT_NAME == ""
        ? ""
        : editRow.AACCT_NAME;
    editRow.REMARK = remark + name;
  };
  return (
    <>
      <MLayout
        title={`2.5 會計科目維護(IFAA060F)`}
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
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
              <DropDown
                value={AACCT_YEAR}
                setValue={setAACCT_YEAR}
                onChange={() => {}}
                data={opData.QL_AACCT_YEAR ?? []}
                disabled
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={AACCT_CMP}
                setValue={setAACCT_CMP}
                type="text"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">科目種類</label>
            </div>
            <div className="col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-2 xl:col-span-2">
              <Input
                value={AACCT_ID}
                setValue={setAACCT_ID}
                type="text"
                disabled={true}
              />
            </div>
          </div>
        </MLayout.panelGridMaster>

        {/* 編輯的Panel 會渲染在編輯頁 */}

        <MLayout.panelMaster>
          {reportType === "1" && (
            <div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_YEAR"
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
                          年度
                        </label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          onChange={() => DL_ACORE_FUND()}
                          data={opData.DL_AACCT_YEAR}
                          disabled={status == KsiEnum.status.edit}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_CMP"
                  rules={{
                    required: { value: true, message: "!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <label className={`control-label required-label`}>
                          單位
                        </label>
                      </div>
                      <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-4">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={opData.DL_ACORE_FUND}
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
                  name="editRow.AACCT_CODE"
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
                          maxLength={30}
                          disabled={status == KsiEnum.status.edit}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_CD"
                  rules={{
                    required: { value: true, message: "【借貸別】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title ">
                        <label className="control-label  ">借貸別</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items05}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_NAME"
                  rules={{
                    required: { value: true, message: "【科目名稱】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label ">
                          科目名稱
                        </label>
                      </div>
                      <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4">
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
              {/* <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_ID"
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
                        <label className="control-label ">科目種類</label>
                      </div>
                      <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items01}
                        />
                      </div>
                    </>
                  )}
                />
              </div> */}
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_LEVEL"
                  rules={{
                    required: { value: true, message: "【科目層級】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label ">
                          科目層級
                        </label>
                      </div>
                      <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items07}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_TYPE2"
                  rules={{
                    required: { value: false, message: "" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-3 sm:col-span-2 md:col-span-3 lg:col-span-3 xl:col-span-3   control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label ">收支分類</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items08}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_DISPLAY_SEQ"
                  rules={{
                    required: { value: true, message: "【列印排序】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label">
                          列印排序
                        </label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="text"
                          isNumberText={true}
                          maxLength={12}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_UNIT"
                  rules={{
                    required: {
                      value: false,
                      message: "【數量單位】不可空白!",
                    },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title ">
                        <label className="control-label  ">數量單位</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="number"
                          maxLength={12}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_TYPE5"
                  render={({ field: { onChange, value } }) => (
                    <>
                      <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-2 xl:col-span-2 col-start-2 sm:col-start-2 md:col-start-2 lg:col-start-2 xl:col-start-2 ml-[-20px] flex items-center">
                        <Checkbox
                          text="立沖科目"
                          trueValue={"1"}
                          falseValue={"0"}
                          onChange={onChange}
                          selectedValue={value}
                        />
                      </div>
                    </>
                  )}
                />
                <div className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-3 text-right">
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.AACCT_TYPE6"
                    render={({ field: { onChange, value } }) => (
                      <>
                        <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-2 xl:col-span-2 col-start-2 sm:col-start-2 md:col-start-2 lg:col-start-2 xl:col-start-2 ml-[-20px] flex items-center">
                          <Checkbox
                            text="是否為實帳戶"
                            trueValue={"1"}
                            falseValue={"0"}
                            onChange={onChange}
                            selectedValue={value}
                          />
                        </div>
                      </>
                    )}
                  />
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 text-right">
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.AACCT_DISPLAY"
                    render={({ field: { onChange, value } }) => (
                      <>
                        <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-2 xl:col-span-2 col-start-2 sm:col-start-2 md:col-start-2 lg:col-start-2 xl:col-start-2 ml-[-20px] flex items-center">
                          <Checkbox
                            text="是否列印"
                            trueValue={"1"}
                            falseValue={"0"}
                            onChange={onChange}
                            selectedValue={value}
                          />
                        </div>
                      </>
                    )}
                  />
                </div>
                <div className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-3 text-right">
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.AACCT_PRINT1"
                    render={({ field: { onChange, value } }) => (
                      <>
                        <div className="col-span-3 sm:col-span-3 md:col-span-2 lg:col-span-2 xl:col-span-2 col-start-2 sm:col-start-2 md:col-start-2 lg:col-start-2 xl:col-start-2 ml-[-20px] flex items-center">
                          <Checkbox
                            text="金額欄位是否為零皆列印"
                            trueValue={"1"}
                            falseValue={"0"}
                            onChange={onChange}
                            selectedValue={value}
                          />
                        </div>
                      </>
                    )}
                  />
                </div>
              </div>
              <div className="grid grid-cols-12 mb-1">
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
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label ">科目組合名稱</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-6">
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
            </div>
          )}
          {reportType === "2" && (
            <div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_YEAR"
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
                          年度
                        </label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          onChange={() => DL_ACORE_FUND()}
                          setValue={onChange}
                          data={opData.DL_AACCT_YEAR}
                          disabled={status == KsiEnum.status.edit}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_CMP"
                  rules={{
                    required: { value: true, message: "!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <label className={`control-label required-label`}>
                          單位
                        </label>
                      </div>
                      <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={opData.DL_ACORE_FUND}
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
                  name="editRow.AACCT_CODE"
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
                          isNumberText
                          maxLength={30}
                          disabled={status == KsiEnum.status.edit}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_CD"
                  rules={{
                    required: { value: true, message: "【借貸別】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title ">
                        <label className="control-label  ">借貸別</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items05}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_NAME"
                  rules={{
                    required: { value: true, message: "【科目名稱】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label">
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
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_DISPLAY_SEQ"
                  rules={{
                    required: { value: true, message: "【列印排序】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label ">
                          列印排序
                        </label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 ">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="number"
                          maxLength={12}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1">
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
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <label className="control-label ">科目組合名稱</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-6">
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
            </div>
          )}
          {reportType === "3" && (
            <div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_YEAR"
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
                          年度
                        </label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          onChange={() => DL_ACORE_FUND()}
                          setValue={onChange}
                          data={opData.DL_AACCT_YEAR}
                          disabled={status == KsiEnum.status.edit}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_CMP"
                  rules={{
                    required: { value: true, message: "!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <label className={`control-label required-label`}>
                          單位
                        </label>
                      </div>
                      <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={opData.DL_ACORE_FUND}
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
                  name="editRow.AACCT_CODE"
                  rules={{
                    required: { value: true, message: "【科目代號】不可空白!" },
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
                          isNumberText
                          maxLength={30}
                          disabled={status == KsiEnum.status.edit}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_CD"
                  rules={{
                    required: { value: true, message: "【借貸別】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title ">
                        <label className="control-label  ">借貸別</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items05}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_NAME"
                  rules={{
                    required: { value: true, message: "【科目名稱】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label ">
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
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_LEVEL"
                  rules={{
                    required: { value: true, message: "【科目層級】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label ">
                          科目層級
                        </label>
                      </div>
                      <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items07}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_DISPLAY_SEQ"
                  rules={{
                    required: { value: true, message: "【列印排序】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4   control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label">
                          列印排序
                        </label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="number"
                          maxLength={12}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title">
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.AACCT_DISPLAY"
                    render={({ field: { onChange, value } }) => (
                      <>
                        <Checkbox
                          text="是否列印"
                          trueValue={"1"}
                          falseValue={"0"}
                          onChange={onChange}
                          selectedValue={value}
                        />
                      </>
                    )}
                  />
                </div>
                <div className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-2 control-title">
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.AACCT_TYPE6"
                    render={({ field: { onChange, value } }) => (
                      <>
                        <Checkbox
                          text="活動類別項目"
                          trueValue={"1"}
                          falseValue={"0"}
                          onChange={onChange}
                          selectedValue={value}
                        />
                      </>
                    )}
                  />
                </div>
                <div className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-2 control-title">
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.AACCT_TYPE7"
                    render={({ field: { onChange, value } }) => (
                      <>
                        <Checkbox
                          text="合計項目"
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
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <label className="control-label ">科目組合名稱</label>
                      </div>
                      <div className="col-span-4 sm:col-span-5 md:col-span-6 lg:col-span-6 xl:col-span-6">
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
            </div>
          )}
          {reportType === "4" && (
            <div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_YEAR"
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
                          年度
                        </label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          onChange={() => DL_ACORE_FUND()}
                          setValue={onChange}
                          data={opData.DL_AACCT_YEAR}
                          disabled={status == KsiEnum.status.edit}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_CMP"
                  rules={{
                    required: { value: true, message: "!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <label className={`control-label required-label`}>
                          單位
                        </label>
                      </div>
                      <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={opData.DL_ACORE_FUND}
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
                  name="editRow.AACCT_CODE"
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
                          isNumberText
                          maxLength={30}
                          disabled={status == KsiEnum.status.edit}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_CD"
                  rules={{
                    required: { value: true, message: "【借貸別】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-3 sm:col-span-2 md:col-span-3 lg:col-span-3 xl:col-span-3 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label ">借貸別</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items05}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_NAME"
                  rules={{
                    required: { value: true, message: "【科目名稱】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label">
                          科目名稱
                        </label>
                      </div>
                      <div className="col-span-3 sm:col-span-2 md:col-span-3 lg:col-span-3 xl:col-span-3">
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
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_TYPE6"
                  rules={{
                    required: { value: true, message: "【帳戶別】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-2 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label">
                          帳戶別
                        </label>
                      </div>
                      <div className="col-span-2 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items02}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_TYPE1"
                  rules={{
                    required: { value: true, message: "【類別】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label">
                          類別
                        </label>
                      </div>
                      <div className="col-span-3 sm:col-span-2 md:col-span-3 lg:col-span-3 xl:col-span-3">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items04}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_TYPE7"
                  rules={{
                    required: { value: true, message: "【備註科目】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label">
                          備註科目
                        </label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items03}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_DISPLAY_SEQ"
                  rules={{
                    required: { value: true, message: "【列印排序】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2  control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label">
                          列印排序
                        </label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="number"
                          maxLength={12}
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_LEVEL"
                  rules={{
                    required: { value: true, message: "【科目層級】不可空白!" },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-3 sm:col-span-2 md:col-span-3 lg:col-span-3 xl:col-span-3 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label ">
                          科目層級
                        </label>
                      </div>
                      <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items07}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
              <div className="grid grid-cols-12 mb-1 mr-10">
                <label className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-2 control-title"></label>
                <div className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title !text-left">
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.AACCT_TYPE5"
                    render={({ field: { onChange, value } }) => (
                      <>
                        <Checkbox
                          text="立沖科目"
                          trueValue={"1"}
                          falseValue={"0"}
                          onChange={onChange}
                          selectedValue={value}
                        />
                      </>
                    )}
                  />
                </div>
                <div className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title !text-left">
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.AACCT_TYPE6"
                    render={({ field: { onChange, value } }) => (
                      <>
                        <Checkbox
                          text="是否實帳戶"
                          trueValue={"1"}
                          falseValue={"0"}
                          onChange={onChange}
                          selectedValue={value}
                        />
                      </>
                    )}
                  />
                </div>
                <div className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title !text-left">
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.AACCT_PRINT1"
                    render={({ field: { onChange, value } }) => (
                      <>
                        <Checkbox
                          text="金額欄位是否為零皆列印"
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
              <div className="grid grid-cols-12 mb-1 mr-10">
                <label className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-2 control-title "></label>

                <div className="col-span-4 sm:col-span-2 md:col-span-2 lg:col-span-3 xl:col-span-3 control-title !text-left">
                  <Controller
                    control={masterHookForm.control}
                    name="editRow.AACCT_DISPLAY"
                    render={({ field: { onChange, value } }) => (
                      <>
                        <Checkbox
                          text="是否列印"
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
              {/* <div className="grid grid-cols-12 mb-1">
                <Controller
                  control={masterHookForm.control}
                  name="editRow.AACCT_COST_ITEM"
                  rules={{
                    required: {
                      value: true,
                      message: "【存貨各科別生產成本歸屬】不可空白!",
                    },
                  }}
                  render={({
                    field: { onChange, value },
                    fieldState: { error },
                  }) => (
                    <>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label required-label">
                          存貨各科別生產成本歸屬
                        </label>
                      </div>
                      <div className="col-span-3 sm:col-span-2 md:col-span-3 lg:col-span-3 xl:col-span-3">
                        <DropDown
                          value={value}
                          setValue={onChange}
                          data={items06}
                        />
                      </div>
                    </>
                  )}
                />
              </div> */}
              <div className="grid grid-cols-12 mb-1">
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
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                        <ErrorIcon error={error} />
                        <label className="control-label ">科目組合名稱</label>
                      </div>
                      <div className="col-span-6 sm:col-span-4 md:col-span-5 lg:col-span-6 xl:col-span-6">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="text"
                          isNumberText
                          disabled={status == KsiEnum.status.edit}
                        />
                      </div>
                    </>
                  )}
                />
              </div>
            </div>
          )}
        </MLayout.panelMaster>
        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AACCT_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>年度</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-3 xl:col-span-3">
                    <DropDown
                      value={value}
                      onChange={() => QL_ACORE_FUND()}
                      setValue={onChange}
                      data={opData.QL_AACCT_YEAR}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AACCT_CMP"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>單位</label>
                  </div>
                  <div className="  sm:col-span-5 md:col-span-6 lg:col-span-6 xl:col-span-6">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_ACORE_FUND}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AACCT_ID"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>科目種類</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={(newValue) => {
                        // 原始的 onChange 逻辑
                        onChange(newValue);
                        // 添加额外的操作，比如执行查询或更新 reportType
                        if (newValue === "1") {
                          setReportType("1");
                        }
                        if (newValue === "2") {
                          setReportType("4");
                        }
                        if (newValue === "3") {
                          setReportType("2");
                        }
                        if (newValue === "4") {
                          setReportType("3");
                        }
                      }}
                      data={items01}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AACCT_CODE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label`}>科目代碼</label>
                  </div>
                  <div className=" col-span-6 sm:col-span-6 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <Input
                      value={value ?? ""}
                      onChange={() => get_acc()}
                      setValue={onChange}
                      type="text"
                      isNumberText
                      maxLength={30}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AACCT_NAME"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label`}>科目名稱</label>
                  </div>
                  <div className=" col-span-6 sm:col-span-6 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      maxLength={30}
                    />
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
              name="searchData.AACCT_YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>年度</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-3 xl:col-span-3">
                    <DropDown
                      value={value}
                      onChange={() => QL_ACORE_FUND()}
                      setValue={onChange}
                      data={opData.QL_AACCT_YEAR}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AACCT_CMP"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>單位</label>
                  </div>
                  <div className="  sm:col-span-6 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_ACORE_FUND}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AACCT_ID"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>科目種類</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={items01}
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
