/**
 * 程式名稱：員工子視窗(目前應用於IFAE790F)
 * 系統代號：IFAE890Q
 * 作    者：楊凱翔
 * 日    期：2025/2/21
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */

import { useState, useContext, useEffect } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { QuModalContext } from "../../Component/QuModal";
import { useForm, Controller } from "react-hook-form";
import DropDown from "../../Component/DropDown";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons/faDownload";
import { nvl } from "../../Common/Function";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";

//此處的isMultiSelect屬性不是必要，因為不只一個地方使用到他，一個為單筆選擇，另一個為多筆選擇，所以才加上isMultiSelect做區分
const Index = () => {
  const progNo = "IFAS260F";
  const {
    show,
    setShow,
    sender,
    quModalCallbackedEvent,
    quModalCallbackingEvent,
    isMultiSelect,
    isAutoSearch,
    setQuModalInitedEvent,
  } = useContext(QuModalContext) || {};

  const handleRowSelect = (rowData, rowIdx) => {
    if (rowData && rowData.BRANCH_NO) {
      quModalCallbackedEvent({
        data: rowData,
        index: rowIdx,
        dst: sender,
        oldRow: rowData,
      });
      setShow(false); //選擇後關閉視窗
    } else {
      console.warn("Invalid row data");
    }
  };

  const columnDefs = [
    {
      field: "",
      width: "50px",
      header: isMultiSelect ? "" : "選取",
      selectable: isMultiSelect,
      itemTemplate: (rowData, rowIdx) => {
        return (
          <div className="flex justify-center">
            <button
              className="flex items-center"
              onClick={() => handleRowSelect(rowData, rowIdx)}
            >
              <FontAwesomeIcon
                icon={faDownload}
                className="text-gray-600 hover:text-red-500"
              />
            </button>
          </div>
        );
      },
    },
    {
      field: "EBD_BRANCHNO",
      width: "250px",
      header: "銀行代碼",
    },
    {
      field: "EBD_BRANCHNM",
      width: "350px",
      header: "銀行名稱",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [11];
  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  const searchData = masterHookForm.watch("searchData", {});
  const editRow = masterHookForm.watch("editRow");
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});

  const events = {
    inited: () => {
      masterHookForm.setValue("searchData.BRANCH_NO", "");
      masterHookForm.setValue("searchData.BRANCH_NM", "");
    },
    searching: () => {},
    searched: () => {},
    searched_error: () => {},
    quModalInited: () => {
      events.doSearch();
    },
    quModaling: () => {},
  };
  return (
    <>
      <Q_Layout
        title={`查詢銀行程式(IFAS260F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        events={events}
        setOpData={setOpData}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        <Q_Layout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.BRANCH_NO"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <label className={`control-label`}>銀行代碼</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <Input value={value} setValue={onChange} type="text" />
                  </div>
                  {console.log("opdatawewe", opData)}
                  {console.log("rowDatawewe", rowData)}
                  
                </>
              )}
            />
          </div>

          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.BRANCH_NM"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <label className={`control-label`}>銀行名稱</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
                  <Input value={value} setValue={onChange} type="text" />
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
