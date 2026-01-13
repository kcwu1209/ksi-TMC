/**
 * 程式名稱：9.1.18 現金流量表公式設定檔
 * 系統代號：IFAA180F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useContext } from "react";
import { useEffect } from "react";
import MDLayout from "../../Layout/MD_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import RadioGroup from "../../Component/Radio";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { addDetails } from "../../Common/Function";
import { KsiEnum } from "../../Common/Config";
import DataTable from "../../Component/Datatable";
import { faPlus, faMinus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { _doDelMutiDetailRow, _doInsDetailRow } from "../../Layout/mylib";
import DropDown from "../../Component/DropDown";
import { PartialLayout } from "../../Layout/layout_component";
import { IsRequiredD, IsReadOnlyD } from "../../Common/Function";
import { doQuOther } from "../../Common/Const";
import { LoadingContext } from "../Shared/Layout";

//「種類」下拉內容

const items1 = [
  { DESC: "3.餘絀撥補表", KEY: "3", icon: null },
  { DESC: "4.現金流量表", KEY: "4", icon: null },
];

const items2 = [];
items2.push({
  DESC: "1.預算",
  KEY: "1",
  icon: null,
});
items2.push({
  DESC: "2.決算",
  KEY: "2",
  icon: null,
});

const items3 = [];
items3.push({
  DESC: "0.全部顯示",
  KEY: "0",
  icon: null,
});
items3.push({
  DESC: "1.增方顯示",
  KEY: "1",
  icon: null,
});
items3.push({
  DESC: "2.減方顯示",
  KEY: "2",
  icon: null,
});
items3.push({
  DESC: "3.比較增減增方顯示",
  KEY: "3",
  icon: null,
});
items3.push({
  DESC: "4.比較增減減方顯示",
  KEY: "4",
  icon: null,
});

const items4 = [];
items4.push({
  DESC: "--請選擇--",
  KEY: "",
  icon: null,
});
items4.push({
  DESC: "1.本期餘額",
  KEY: "1",
  icon: null,
});
items4.push({
  DESC: "2.比較增減",
  KEY: "2",
  icon: null,
});
items4.push({
  DESC: "3.前期餘額",
  KEY: "3",
  icon: null,
});
items4.push({
  DESC: "4.本表科目",
  KEY: "4",
  icon: null,
});
items4.push({
  DESC: "5.自行輸入",
  KEY: "5",
  icon: null,
});
items4.push({
  DESC: "6.本期借累",
  KEY: "6",
  icon: null,
});
items4.push({
  DESC: "7.本期貸累",
  KEY: "7",
  icon: null,
});
items4.push({
  DESC: "8.購建固定資產",
  KEY: "8",
  icon: null,
});
items4.push({
  DESC: "9.購建非業務資產",
  KEY: "9",
  icon: null,
});
items4.push({
  DESC: "A.遞延費用",
  KEY: "A",
  icon: null,
});
items4.push({
  DESC: "B.撥用賸餘",
  KEY: "B",
  icon: null,
});
items4.push({
  DESC: "C.業務活動之折舊及折耗",
  KEY: "C",
  icon: null,
});
items4.push({
  DESC: "D.業務外活動之折舊及折耗",
  KEY: "D",
  icon: null,
});
items4.push({
  DESC: "E.業務活動之攤銷",
  KEY: "E",
  icon: null,
});
items4.push({
  DESC: "F.業務外活動之攤銷",
  KEY: "F",
  icon: null,
});
items4.push({
  DESC: "G.資產短絀",
  KEY: "G",
  icon: null,
});

const items5 = [];
items5.push({
  DESC: "D.借餘",
  KEY: "D",
  icon: null,
});
items5.push({
  DESC: "C.貸餘",
  KEY: "C",
  icon: null,
});

const items6 = [];
items6.push({
  DESC: "1.加",
  KEY: "1",
  icon: null,
});
items6.push({
  DESC: "2.減",
  KEY: "2",
  icon: null,
});

const items7 = [];
items7.push({
  DESC: "0.全部",
  KEY: "0",
  icon: null,
});
items7.push({
  DESC: "1.增方",
  KEY: "1",
  icon: null,
});
items7.push({
  DESC: "2.減方",
  KEY: "2",
  icon: null,
});

const items8 = [];
items8.push({
  DESC: "31.餘絀撥補表(預算)計算公式一覽表",
  KEY: "31",
  icon: null,
});
items8.push({
  DESC: "32.餘絀撥補表(決算)計算公式一覽表",
  KEY: "32",
  icon: null,
});
items8.push({
  DESC: "41.現金流量表(預算)計算公式一覽表",
  KEY: "41",
  icon: null,
});
items8.push({
  DESC: "42.現金流量表(決算)計算公式一覽表",
  KEY: "42",
  icon: null,
});

const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAA180F";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "AMSOURCE_CODE",
      width: "100px",
      header: "科目代碼",
    },
    {
      field: "AMACCOUNT_NAME",
      width: "300px",
      header: "科目名稱",
    },
    {
      field: "AMSOURCE_TYPE3_NM",
      width: "550px",
      header: "增減別",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；999：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11];
  // (選) 目前opData 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status  set方法必須傳入MDLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (必) 目前選中的RowData  set方法必須傳入MDLayout setSelection props
  const [selection, setSelection] = useState({});
  const [AMSOURCE_YEAR, setAMSOURCE_YEAR] = useState("");
  const [AMSOURCE_FUND, setAMSOURCE_FUND] = useState("");
  const [AMSOURCE_ID, setAMSOURCE_ID] = useState("");
  const [AMSOURCE_KIND, setAMSOURCE_KIND] = useState("");
  const [details, setDetails] = useState([]);
  //(必要) hookform
  const masterHookForm = useForm();
  //(必要) hookform
  const searchHookForm = useForm();
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.getValues("searchData");
  const displayRow = useForm();
  const [isShow, setIsShow] = useState(false);
  //const { showloading, setshowloading } = useContext(LoadingContext);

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

  //開啟自定義視窗
  const openModal = () => {
    setIsShow(true); //開啟 modal
  };

  //按下自定義視窗的確定按鈕
  const Submit = () => {
    MON_POST();
  };

  //按下自定義視窗的取消、X按鈕
  const Cancel = () => {
    setIsShow(false); //關閉 modal
  };
  //拷貝條件查詢Modal
  const ModalProps = {
    title: "請輸入過帳條件",
    show: isShow,
    className: "mt-[8%]",
    setShow: setIsShow,
    submit: Submit,
    cancel: Cancel,
    onClose: Cancel,
  };
  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: async (a_arg) => {
      setAMSOURCE_YEAR(a_arg.searchData.AMSOURCE_YEAR);
      setAMSOURCE_FUND(
        a_arg.opData.DL_AMSOURCE_FUND.filter(
          (item) => item.KEY === a_arg.searchData.AMSOURCE_FUND
        )[0].DESC
      );
      if (a_arg.searchData.AMSOURCE_ID == "3") {
        setAMSOURCE_ID("3.餘絀撥補表");
      } else {
        setAMSOURCE_ID("4.現金流量表");
      }
      if (a_arg.searchData.AMSOURCE_KIND == "1") {
        setAMSOURCE_KIND("1.預算");
      } else {
        setAMSOURCE_KIND("2.決算");
      }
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
      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
      setAMSOURCE_YEAR(searchData.AMSOURCE_YEAR);
      setAMSOURCE_FUND(
        opData.DL_AMSOURCE_FUND.filter(
          (item) => item.KEY === searchData.AMSOURCE_FUND
        )[0].DESC
      );
      if (searchData.AMSOURCE_ID == "3") {
        setAMSOURCE_ID("3.餘絀撥補表");
      } else {
        setAMSOURCE_ID("4.現金流量表");
      }
      if (searchData.AMSOURCE_KIND == "1") {
        setAMSOURCE_KIND("1.預算");
      } else {
        setAMSOURCE_KIND("2.決算");
      }
    },
    searched_error: (a_arg) => {
      swal.fire("searched_error", "", "warning");
    },
    inserted: () => {
      masterHookForm.setValue("editRow.AMSOURCE_YEAR", searchData.N_YEAR);
      masterHookForm.setValue("editRow.AMSOURCE_FUND", searchData.N_FUND);
      masterHookForm.setValue("editRow.AMSOURCE_ID", "3");
      masterHookForm.setValue("editRow.AMSOURCE_KIND", "1");
      masterHookForm.setValue("editRow.AMSOURCE_TYPE3", "0");
    },
    //有問題
    posting: (a_arg) => {
      console.log(detailsData0);
      console.log(masterHookForm.watch("detailsData0"));

      let I_detail = detailsData0;
      if (I_detail.length == 0) {
        a_arg.cancel = true;
        a_arg.async = true;
        setshowloading(false);
        swal.fire("明細資料尚未建立!");
      }
      I_detail.forEach((a_row) => {
        // 更新每個 a_row 的字段值
        a_row["AMSOURCE_YEAR"] = editRow.AMSOURCE_YEAR;
        a_row["AMSOURCE_FUND"] = editRow.AMSOURCE_FUND;
        a_row["AMSOURCE_ID"] = editRow.AMSOURCE_ID;
        a_row["AMSOURCE_KIND"] = editRow.AMSOURCE_KIND;
        a_row["AMSOURCE_CODE"] = editRow.AMSOURCE_CODE;
        a_row["AMSOURCE_TYPE3"] = editRow.AMSOURCE_TYPE3;

        // 檢查 AMSOURCE_USE1 是否為空或 null，並設置為空字符串
        if (!a_row["AMSOURCE_USE1"]) {
          a_row["AMSOURCE_USE1"] = "";
        }
      });
    },
    posted: () => {},
    posted_error: () => {},
    deleting: () => {},
    deleted: () => {},
    copying: () => {},
    copyed: () => {},
    printing: () => {
      // searchHookForm.setValue("searchData.ID", selection["ID"]);
    },
    expXLSing: () => {
      // searchHookForm.setValue("searchData.ID", selection["ID"]);
    },
    expXLSing_error: (a_arg) => {
      if (a_arg.msg.indexOf("666") != -1) {
        a_arg.msg = "輸入範圍內查不到相符合資料，請查明後繼續";
      }
    },
    detailInsertedEvent: (a_arg) => {
      const values = masterHookForm.getValues("detailsData0");
      const lastIndex = values.length - 1;
      if (a_arg.index == 0) {
        details0DataHook.update(lastIndex, {
          ...values[lastIndex],
          AMSOURCE_TYPE4: "D",
          AMSOURCE_TYPE1: "1",
          AMSOURCE_TYPE5: "0",
        });
      }
    },
    detailInsertingEvent: (a_arg) => {
      // const lastIndex = masterHookForm.getValues("detailsData0");
      // if (a_arg.index == 0) {
      //   details0DataHook.update(lastIndex, { AMSOURCE_TYPE4: "D" });
      //   details0DataHook.update(lastIndex, { AMSOURCE_TYPE1: "1" });
      //   details0DataHook.update(lastIndex, { AMSOURCE_TYPE5: "0" });
      // }
    },
    detailCopyedEvent: () => {
      swal.fire("copyed 事件", "", "info");
    },
    detailCopyingEvent: () => {},
    multiDetailDeletingEvent: () => {},
    multiDetailDeletedEvent: () => {},
    detailDeletingEvent: () => {},
    detailDeletedEvent: () => {},
  };
  const sdata = items1.KEY;

  //(必) 明細的gridDetails(對應到angular版的gridDetails，為2維陣列)
  let gridDetails = [];
  // #region 第一個明細資料設定
  //(選) 每個detailsData的fieldArray的render key，預設的欄位名稱為id，如果剛好明細資料中有id，要設定此變數
  const details0DataHookKeyName = "uid";
  //(必) 明細資料的資料建立，必須綁定masterHookForm
  const details0DataHook = useFieldArray({
    control: masterHookForm.control,
    name: "detailsData0",
    keyName: details0DataHookKeyName,
  });
  //(必) 明細資料的watch
  const detailsData0 = masterHookForm.watch("detailsData0");
  //設定gridDetails中第一個gridDetail的欄位與是否要有特定的功能按鈕，目前有"選取"、"複製"、"刪除""
  addDetails(
    gridDetails,
    true,
    true,
    true,
    [
      {
        field: "AMSOURCE_CODE1",
        width: "300px",
        header: "資料來源科目",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AMSOURCE_CODE1}
              control={masterHookForm.control}
              name={`detailsData0.[${rowIdx}].AMSOURCE_CODE1`}
              rules={{
                required: {
                  value: IsRequiredD(
                    "AMSOURCE_CODE1",
                    MasterClassOut,
                    0,
                    rawData,
                    events
                  ),
                  message: "【資料來源科目】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12">
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_AMSOURCE_CODE1}
                      disabled={IsReadOnlyD(
                        "AMSOURCE_CODE1",
                        MasterClassOut,
                        status,
                        0,
                        rawData,
                        events
                      )}
                    />
                  </div>
                </div>
              )}
            />
          );
        },
      },
      {
        field: "AMSOURCE_USE1",
        width: "150px",
        header: "資料來源用途別",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AMSOURCE_USE1}
              name={`detailsData0.[${rowIdx}].AMSOURCE_USE1`}
              rules={{
                required: {
                  value: IsRequiredD(
                    "AMSOURCE_USE1",
                    MasterClassOut,
                    0,
                    rawData,
                    events
                  ),
                  message: "【資料來源用途別】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_AMSOURCE_USE1}
                        disabled={IsReadOnlyD(
                          "AMSOURCE_USE1",
                          MasterClassOut,
                          status,
                          0,
                          rawData,
                          events
                        )}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "AMSOURCE_TYPE2",
        width: "150px",
        header: "金額性質",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AMSOURCE_TYPE2}
              name={`detailsData0.[${rowIdx}].AMSOURCE_TYPE2`}
              rules={{
                required: {
                  value: IsRequiredD(
                    "AMSOURCE_TYPE2",
                    MasterClassOut,
                    0,
                    rawData,
                    events
                  ),
                  message: "【金額性質】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={items4}
                        disabled={IsReadOnlyD(
                          "AMSOURCE_TYPE2",
                          MasterClassOut,
                          status,
                          0,
                          rawData,
                          events
                        )}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "AMSOURCE_TYPE4",
        width: "100px",
        header: "借貸別",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AMSOURCE_TYPE4}
              name={`detailsData0.[${rowIdx}].AMSOURCE_TYPE4`}
              rules={{
                required: {
                  value: IsRequiredD(
                    "AMSOURCE_TYPE4",
                    MasterClassOut,
                    0,
                    rawData,
                    events
                  ),
                  message: "【借貸別】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className=" col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={items5}
                        disabled={IsReadOnlyD(
                          "AMSOURCE_TYPE4",
                          MasterClassOut,
                          status,
                          0,
                          rawData,
                          events
                        )}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "AMSOURCE_TYPE1",
        width: "100px",
        header: "加減項",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AMSOURCE_TYPE1}
              name={`detailsData0.[${rowIdx}].AMSOURCE_TYPE1`}
              rules={{
                required: {
                  value: IsRequiredD(
                    "AMSOURCE_TYPE1",
                    MasterClassOut,
                    0,
                    rawData,
                    events
                  ),
                  message: "【加減項】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={items6}
                        disabled={IsReadOnlyD(
                          "AMSOURCE_TYPE1",
                          MasterClassOut,
                          status,
                          0,
                          rawData,
                          events
                        )}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
      {
        field: "AMSOURCE_TYPE5",
        width: "100px",
        header: "加減條件",
        itemTemplate: (rawData, rowIdx) => {
          return (
            <Controller
              control={masterHookForm.control}
              //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
              key={details0DataHook.fields[rowIdx]?.AMSOURCE_TYPE5}
              name={`detailsData0.[${rowIdx}].AMSOURCE_TYPE5`}
              rules={{
                required: {
                  value: IsRequiredD(
                    "AMSOURCE_TYPE5",
                    MasterClassOut,
                    0,
                    rawData,
                    events
                  ),
                  message: "【加減條件】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => {
                return (
                  <div className="grid grid-cols-12">
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                    </div>
                    <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-12">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={items7}
                        disabled={IsReadOnlyD(
                          "AMSOURCE_TYPE5",
                          MasterClassOut,
                          status,
                          0,
                          rawData,
                          events
                        )}
                      />
                    </div>
                  </div>
                );
              }}
            />
          );
        },
      },
    ],
    events.detailDeletingEvent,
    events.detailDeletedEvent,
    events.detailCopyedEvent,
    events.detailCopyingEvent,
    details0DataHook,
    details0DataHookKeyName,
    masterHookForm,
    details
  );
  //(選)如果有選擇資料的功能，必須要宣告下面2行
  const [detailSelections, setDetailSelections] = useState([]);
  const onDetailsSelectionChange = (selections) => {
    setDetailSelections([...selections]);
  };
  // #endregion

  //這裡是抓搜尋值
  const [reportType, setReportType] = useState(""); // 初始報表類行為 "空"
  const [selectedItem, setSelectedItem] = useState(
    // 找到選單值 綁定reportType
    items1.find((item) => item.KEY === reportType)
  );
  // 當報表類型變化時，更新所選項
  useEffect(() => {
    setSelectedItem(items1.find((item) => item.KEY === reportType));
  }, [reportType]);

  //年度→基金別下拉(編輯)
  const GET_DL_FUND = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["AMSOURCE_YEAR"] = editRow.AMSOURCE_YEAR;
    doQuOther(progNo, l_delta).then((result) => {
      opData.DL_AMSOURCE_FUND.filter = result.GET_FUND;
      // 判斷下拉是否有資料
      if (
        opData.DL_AMSOURCE_FUND.filter != null &&
        opData.DL_AMSOURCE_FUND.filter(
          (item) => (item.KEY === searchData.AMACCOUNT_FUND)[0].KEY == null
        )
      ) {
        //預設帶入第一筆
        masterHookForm.setValue(
          "editRow.AMSOURCE_FUND",
          opData.DL_AMSOURCE_FUND[0].KEY
        );
        GET_DL_ACC();
      } else if (editRow.AMSOURCE_FUND == null) {
        masterHookForm.setValue(
          "editRow.AMSOURCE_FUND",
          opData.DL_AMSOURCE_FUND[0].KEY
        );
        GET_DL_ACC();
      } else {
        //無資料則清空會計科目
        masterHookForm.setValue(opData.DL_AMSOURCE_CODE1, "");
        masterHookForm.setValue(opData.DL_AMSOURCE_CODE, "");
        masterHookForm.setValue(opData.DL_AMSOURCE_CODE2, "");
        masterHookForm.setValue(opData.DL_AMSOURCE_USE1, "");
      }
    });
  };

  //年度→基金別下拉(查詢)
  const GET_QL_FUND = (value) => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["AMSOURCE_YEAR"] = searchData.AMSOURCE_YEAR;
    doQuOther(progNo, l_delta).then((result) => {
      opData.QL_AMSOURCE_FUND = result.GET_FUND;
      if (
        opData.QL_AMSOURCE_FUND != "" &&
        opData.QL_AMSOURCE_FUND.filter(
          (item) => (item.KEY === searchData.AMSOURCE_FUND)[0] == null
        )
      ) {
        //預設帶入第一筆
        masterHookForm.setValue(
          searchData.AMSOURCE_FUND,
          opData.QL_AMSOURCE_FUND[0].KEY
        );
      } else if (searchData.AMSOURCE_FUND == null) {
        masterHookForm.setValue(
          searchData.AMSOURCE_FUND,
          opData.QL_AMSOURCE_FUND[0].KEY
        );
      }
    });
  };
  //會計科目、用途別連動
  const GET_DL_ACC = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_ACC"; //指定那一個查詢
    l_delta.oldRow["AMSOURCE_YEAR"] = editRow.AMSOURCE_YEAR;
    l_delta.oldRow["AMSOURCE_FUND"] = editRow.AMSOURCE_FUND;
    doQuOther(l_delta).then((Tables) => {
      masterHookForm.setValue(
        opData.DL_AMSOURCE_CODE1,
        Tables.QL_AMSOURCE_CODE1
      );
      masterHookForm.setValue(opData.DL_AMSOURCE_CODE, Tables.QL_AMSOURCE_CODE);
      masterHookForm.setValue(
        opData.DL_AMSOURCE_CODE2,
        Tables.QL_AMSOURCE_CODE2
      );
      masterHookForm.setValue(opData.DL_AMSOURCE_USE1, Tables.QL_AMSOURCE_USE1);
    });
  };
  return (
    <>
      <MDLayout
        title={`9.1.18 餘絀撥補表及現金流量表公式設定(IFAA180F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        events={events}
        columnDefs={columnDefs}
        setOpData={setOpData}
        setStatus={setStatus}
        setRowData={setRowData}
        setSelection={setSelection}
        selection={selection}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        detailsDataHooks={[details0DataHook]}
        details={details}
        setDetails={setDetails}
        setMasterClassOut={setMasterClassOut}
      >
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MDLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">年度</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={AMSOURCE_YEAR}
                setValue={setAMSOURCE_YEAR}
                type="text"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={AMSOURCE_FUND}
                setValue={setAMSOURCE_FUND}
                type="text"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">報表種類</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2">
              <Input
                value={AMSOURCE_ID}
                setValue={setAMSOURCE_ID}
                onChange={(e) => setAMSOURCE_ID(e.target.value)}
                type="text"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">預決別</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={AMSOURCE_KIND}
                setValue={setAMSOURCE_KIND}
                onChange={(e) => setAMSOURCE_KIND(e.target.value)}
                type="text"
                disabled={true}
              />
            </div>
          </div>
        </MDLayout.panelGridMaster>
        <MDLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.AMSOURCE_YEAR"
              rules={{
                required: { value: true, message: "【年度】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      年度
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_DL_FUND()}
                      data={opData.DL_AMSOURCE_YEAR}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.AMSOURCE_FUND"
              rules={{
                required: { value: true, message: "【單位】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      單位
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_DL_ACC()}
                      data={opData.DL_AMSOURCE_FUND}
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
              name="editRow.AMSOURCE_ID"
              rules={{
                required: { value: true, message: "【報表種類】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      報表種類
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={(newValue) => {
                        onChange(newValue); // 更新表单字段的值
                        setReportType(newValue); // 更新报表类型
                      }}
                      data={items1}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.AMSOURCE_KIND"
              rules={{
                required: { value: true, message: "【預決別】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      預決別
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={items2}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {reportType === "3" && (
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="editRow.AMSOURCE_CODE"
                rules={{
                  required: { value: true, message: "【科目名稱】不可空白!" },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <label className={`control-label `}>科目名稱</label>
                    </div>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_AMSOURCE_CODE}
                        disabled={status == KsiEnum.status.edit}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="editRow.AMSOURCE_TYPE3"
                rules={{
                  required: { value: true, message: "【增減別】不可空白!" },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <ErrorIcon error={error} />
                      <label className={`control-label`}>增減別</label>
                    </div>
                    <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-2">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={items3}
                      />
                    </div>
                  </>
                )}
              />
            </div>
          )}
          {(reportType === "4" || !reportType) && (
            <div className="grid grid-cols-12 form-group">
              <Controller
                control={masterHookForm.control}
                name="editRow.AMSOURCE_CODE"
                rules={{
                  required: { value: true, message: "【科目名稱】不可空白!" },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <label className={`control-label `}>科目名稱</label>
                    </div>
                    <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-4">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.DL_AMSOURCE_CODE2}
                        disabled={status == KsiEnum.status.edit}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="editRow.AMSOURCE_TYPE3"
                rules={{
                  required: { value: true, message: "【增減別】不可空白!" },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                      <label className={`control-label`}>增減別</label>
                    </div>
                    <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-2">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={items3}
                      />
                    </div>
                  </>
                )}
              />
            </div>
          )}

          <div>
            <div className="gridDetailToolbar mt-5 mb-0 flex items-center">
              <div className="btn-group btn-group-sm ">
                <button
                  type="button"
                  id="btnIns_D1"
                  className=" btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2 !mr-1"
                  onClick={() =>
                    _doInsDetailRow(
                      0,
                      status,
                      gridDetails,
                      events.detailInsertingEvent,
                      events.detailInsertedEvent,
                      (dataIndex, l_newRow) => {
                        details0DataHook.append(l_newRow);
                      },
                      null,
                      detailsData0,
                      details
                    )
                  }
                >
                  <FontAwesomeIcon icon={faPlus} />
                  新增
                </button>
                <button
                  type="button"
                  id="btnDel_D1"
                  className="btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#1f6650] !px-4 !py-2"
                  onClick={() => {
                    _doDelMutiDetailRow(
                      0,
                      status,
                      events.multiDetailDeletingEvent,
                      events.multiDetailDeletedEvent,
                      detailSelections,
                      setDetailSelections,
                      detailsData0,
                      details0DataHook.remove
                    );
                  }}
                >
                  <FontAwesomeIcon icon={faMinus} />
                  刪除
                </button>
              </div>
            </div>
            <div className="gridDetailPanel ">
              <Controller
                control={masterHookForm.control}
                name="detailsData0"
                render={({ field: { value } }) => (
                  <DataTable
                    columns={gridDetails[0].columnDefs}
                    value={value}
                    scrollable
                    scrollHeight={"600px"}
                    selectable
                    selectionMode="checkbox"
                    onSelectionChange={onDetailsSelectionChange}
                    selection={detailSelections}
                    resizableColumns
                    events={gridDetails[0].events} //新增後讓捲軸跳動
                  />
                )}
              />
            </div>
          </div>
        </MDLayout.panelMaster>

        {/* 查詢的Search Panel panelSearch */}
        <MDLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AMSOURCE_YEAR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">年度</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_QL_FUND()}
                      data={opData.DL_AMSOURCE_YEAR}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AMSOURCE_FUND"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">單位</label>
                  </div>
                  <div className="  sm:col-span-6 md:col-span-7 lg:col-span-7 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_AMSOURCE_FUND}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AMSOURCE_ID"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">報表種類</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={(newValue) => {
                        // 原始的 onChange 逻辑
                        onChange(newValue);
                        // 添加额外的操作，比如执行查询或更新 reportType
                        if (newValue === "3") {
                          setReportType("3");
                        } else if (newValue === "4") {
                          setReportType("4");
                        }
                      }}
                      data={items1}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.AMSOURCE_KIND"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">預決別</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                    <DropDown value={value} setValue={onChange} data={items2} />
                  </div>
                </div>
              )}
            />
          </div>
        </MDLayout.panelSearch>
        <PartialLayout.partialPanelPrint>
          <div className=" w-[200px] md:w-[600px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.AMSOURCE_YEAR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">年度</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_QL_FUND()}
                      data={opData.DL_AMSOURCE_YEAR}
                    />
                  </div>
                </div>
              )}
            />

            <Controller
              control={searchHookForm.control}
              name="searchData.AMSOURCE_FUND"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">基金別</label>
                  </div>
                  <div className="  sm:col-span-6 md:col-span-7 lg:col-span-7 xl:col-span-6">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_AMSOURCE_FUND}
                    />
                  </div>
                </div>
              )}
            />

            <Controller
              control={searchHookForm.control}
              name="searchData.REPORT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <ErrorIcon error={error} />
                    <label className="control-label">報表別</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-6">
                    <DropDown value={value} setValue={onChange} data={items8} />
                  </div>
                </div>
              )}
            />
          </div>
        </PartialLayout.partialPanelPrint>
      </MDLayout>
    </>
  );
};

export default Index;
