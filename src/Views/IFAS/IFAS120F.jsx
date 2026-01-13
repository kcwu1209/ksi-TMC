/**
 * 程式名稱：審核明細查詢-預算執行資料審核作業-明細子視窗(目前運用:COFAD123F)
 * 系統代號：IFAS120F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useContext } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import { useForm, Controller } from "react-hook-form";
import DropDown from "../../Component/DropDown";
import QuModal, { QuBtn, QuModalContext } from "../../Component/QuModal";
import Input from "../../Component/Input";
import { isEmpty } from "../../Common/Function";

const Index = ({ isMultiSelect = false, isAutoSearch = false }) => {
  const progNo = "IFAS120F";

  const columnDefs1 = [
    {
      field: "ACNT_NM",
      width: "350px",
      header: "會計科目",
    },
    {
      field: "EINOUTTI_BAMT_SUM",
      width: "150px",
      header: "全年度預算總額",
      type: "money",
    },
    {
      field: "EINOUTTI_AMT",
      width: "150px",
      header: "本次申請調整數",
      type: "money",
    },
  ];

  const columnDefs2 = [
    {
      field: "ACNT_NM",
      width: "350px",
      header: "會計科目",
    },
    {
      field: "EPATCHTI_AMT",
      width: "150px",
      header: "補辦金額",
      type: "money",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [];
  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();

  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});
  const [TYPE, setTYPE] = useState("");

  // const { initialValue } = useContext(QuModalContext);
  // if (initialValue) {
  //   //   masterHookForm.setValue("searchData.YEAR", "113");
  //   //   masterHookForm.setValue("searchData.FUND", "018");
  //   //   masterHookForm.setValue("searchData.TYPE", "1");
  //   //   masterHookForm.setValue("searchData.CASE_NO", "113700004");
  //   console.log("成功！", initialValue);
  // }

  const getColumnDefs = () => {
    if (TYPE === "1") {
      return columnDefs1;
    } else {
      return columnDefs2;
    }
  };
  const columnDefs = getColumnDefs();

  const events = {
    inited: () => {},
    searching: () => {},
    searched: () => {},
    posted_error: (a_arg) => {
      var MSG = "";
      if (MSG != "") {
        swal.fire(MSG, "", "warning");
        a_arg.cancel = true;
        a_arg.isShowMessage = false;
        return;
      }
    },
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
      for (let i = 0; i < a_arg.initialValue.length; i++) {
        if (a_arg.sender == a_arg.initialValue[i].ROWSEQ.toString()) {
          masterHookForm.setValue(
            "searchData.YEAR",
            a_arg.initialValue[i].EINOUTMI_NO.substring(0, 3)
          );
          masterHookForm.setValue(
            "searchData.FUND",
            a_arg.initialValue[i].FUND
          );
          masterHookForm.setValue(
            "searchData.TYPE",
            a_arg.initialValue[i].KIND
          );
          masterHookForm.setValue(
            "searchData.CASE_NO",
            a_arg.initialValue[i].EINOUTMI_NO
          );

          setTYPE(a_arg.initialValue[i].KIND);
        }
      }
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

  return (
    <>
      <Q_Layout
        title={`審核明細查詢(IFAS120F)`}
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
        <Q_Layout.panelMaster>
          <></>
        </Q_Layout.panelMaster>
      </Q_Layout>
    </>
  );
};

export default Index;
