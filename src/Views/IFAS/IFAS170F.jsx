/**
 * 程式名稱：技訓設備建置查詢(目前運用:COFAB007F)
 * 系統代號：IFAS170F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useContext, useEffect } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import DropDown from "../../Component/DropDown";
import QuModal, { QuBtn, QuModalContext } from "../../Component/QuModal";
import Input from "../../Component/Input";
import { isEmpty } from "../../Common/Function";
import { Checkbox } from "../../Component/Checkbox";

const Index = () => {
  //(必要)  1. axios 會使用 (/api/api${progNo}/init)  程式代碼 傳入Qlayout元件
  const progNo = "IFAS170F";
  const { isMultiSelect } = useContext(QuModalContext) || {};
  //(必要)  2. 定義Grid欄位內容  傳入Qlayout元件
  const columnDefs = [
    {
      field: "",
      width: "50px",
      header: isMultiSelect ? "" : "選取",
      selectable: isMultiSelect,
    },
    // {
    //   field: "chk",
    //   width: "50px",
    //   header: "選擇",
    //   itemTemplate: (rawData, rowIdx) => {
    //     return (
    //       <Controller
    //         control={masterBatchHookForm.control}
    //         key={masterBatchEditRowsHook.fields[rowIdx]?.id}
    //         name={`editRows[${rowIdx}].chk`}
    //         render={({ field }) => (
    //           <div className="flex flex-wrap">
    //             <div className="w-full md:w-full">
    //               <Checkbox
    //                 value={field.value}
    //                 selectedValue={field.value}
    //                 trueValue="Y"
    //                 falseValue="N"
    //                 onChange={field.onChange}
    //               />
    //             </div>
    //           </div>
    //         )}
    //       />
    //     );
    //   },
    // },
    {
      field: "TEC_PROPERTY_NAME",
      width: "110px",
      header: "財產分類",
    },
    {
      field: "TEC_NAME_CMMT",
      width: "180px",
      header: "設備名稱",
    },
    {
      field: "TEC_SPEC",
      width: "250px",
      header: "規格",
    },
    {
      field: "TEC_ITEM",
      width: "180px",
      header: "訓練職類",
    },
    {
      field: "TEC_TYPE2_NAME",
      width: "100px",
      header: "新增或汰換",
    },
    {
      field: "TEC_UNIT",
      width: "80px",
      header: "單位",
    },
    {
      field: "TEC_QTY",
      width: "110px",
      header: "數量",
      type: "money",
    },
    {
      field: "TEC_UPRIC",
      width: "110px",
      header: "數量",
      type: "money",
    },
    {
      field: "TEC_AMT",
      width: "110px",
      header: "金額",
      type: "money",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [11];
  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();
  //(開啟批次儲存時必要)
  const masterBatchHookForm = useForm();
  const masterBatchEditRowsHook = useFieldArray({
    control: masterBatchHookForm.control,
    name: "editRows",
  });
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});
  const [CHK_NM, setCHK_NM] = useState("");

  // const { initialValue } = useContext(QuModalContext);
  // if (initialValue) {
  //   masterHookForm.setValue(
  //     "searchData.YEAR",
  //     initialValue.editRow.BMASSETSM3_YEAR
  //   );
  //   masterHookForm.setValue(
  //     "searchData.FUND",
  //     initialValue.editRow.BMASSETSM3_FUND
  //   );
  //   console.log("成功！", initialValue);
  // }

  const events = {
    inited: () => {},
    searching: () => {},
    searched: () => {},
    searched_error: () => {},
    /**
     * QuModal查詢子視窗顯示事件 quModaling --設定查詢子視窗屬性及預設參數
     * @param {Array} a_arg
     */
    QuModaling: (a_arg) => {},
    /**
     * QuModal查詢子視窗接收資料事件 quModalInited 將初始值放入查詢畫面欄位
     * @param {Array} a_arg
     */
    quModalInited: (a_arg) => {
      masterHookForm.setValue(
        "searchData.YEAR",
        a_arg.initialValue.editRow.BMASSETSM2_YEAR
      );
      masterHookForm.setValue(
        "searchData.FUND",
        a_arg.initialValue.editRow.BMASSETSM2_FUND
      );
      events.doSearch();
    },
    /**
     * QuModal查詢子視窗回傳資料事件 quModalCallbacked
     * @param {Array} a_arg
     */
    quModalCallbacked: () => {},
    /**
     * QuModal查詢子視窗回傳資料前事件 quModalCallbacking
     * 檢查欲回傳之資料、或加入額外欲回傳的資料、或將回傳的資料加工
     * @param {Array} a_arg
     */
    quModalCallbacking: () => {},
  };

  const { initialValue } = useContext(QuModalContext);

  if (initialValue) {
    masterHookForm.setValue(
      "searchData.YEAR",
      initialValue.editRow.BMASSETSM2_YEAR
    );
    masterHookForm.setValue(
      "searchData.FUND",
      initialValue.editRow.BMASSETSM2_FUND
    );
    // events.doSearch();
  }

  //全選按鈕/全不選按鈕
  // const allchk = () => {
  //   if (CHK_NM === "全選") {
  //     setCHK_NM("全不選");
  //     const updatedData = rowData.map((row) => ({
  //       ...row,
  //       chk: "Y",
  //     }));
  //     setRowData(updatedData);
  //   } else {
  //     setCHK_NM("全選");
  //     const updatedData = rowData.map((row) => ({
  //       ...row,
  //       chk: "N",
  //     }));
  //     setRowData(updatedData);
  //   }
  // };

  //確定按鈕→將資料帶回主視窗
  // const doCopyData = () => {};

  //監聽資料(顯示明細資料)
  // useEffect(() => {
  //   masterBatchHookForm.reset({
  //     editRows: rowData,
  //   });
  // }, [rowData]);

  return (
    <>
      <Q_Layout
        title={`技訓設備建置查詢(IFAS170F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        events={events}
        setOpData={setOpData}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        <Q_Layout.rightNavBtn>
          {/* <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1">
            <button
              className={"web-btn btn-main"}
              style={{ marginRight: "16px" }}
              onClick={() => allchk()}
              disabled={rowData.length === 0}
            >
              <span>{CHK_NM}</span>
            </button>
          </div>
          <div
            className={
              "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title pr-1"
            }
          >
            <button
              className={"web-btn btn-main"}
              onClick={() => doCopyData()}
              disabled={rowData.length === 0}
            >
              <span>確定</span>
            </button>
          </div> */}
        </Q_Layout.rightNavBtn>
        <Q_Layout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.YEAR"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label">年度</label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_YEAR}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.FUND"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label">基金別</label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_FUND}
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.TYPE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label">財產分類</label>
                  </div>
                  <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-6 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_TYPE}
                    />
                  </div>
                </>
              )}
            />
          </div>
        </Q_Layout.panelMaster>
      </Q_Layout>
    </>
  );
};

export default Index;
