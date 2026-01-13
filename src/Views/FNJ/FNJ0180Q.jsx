/**
 * 程式名稱：查詢銀行程式
 * 系統代號：FNJ0180Q
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useContext } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import DropDown from "../../Component/DropDown";
import { isEmpty } from "../../Common/Function";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons/faDownload";
import { nvl } from "../../Common/Function";
import { QuModalContext } from "../../Component/QuModal";

const Index = () => {
  const progNo = "FNJ0180Q";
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
    if (rowData) {
      quModalCallbackedEvent({
        data: rowData,
        index: rowIdx,
        dst: sender,
        oldRow: rowData,
      });
      setShow(false);
    } else {
      console.warn("Invalid row data:", rowData);
    }
  };

  const columnDefs = [
    {
      field: "",
      width: "60px",
      header: "選取",
      selectable: isMultiSelect,
      itemTemplate: (rowData, rowIdx) => {
        return (
          <div
            className="flex justify-center"
            onClick={() => handleRowSelect(rowData, rowIdx)}
          >
            <button className="flex items-center">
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
      field: "BANK_CODE",
      width: "160px",
      header: "銀行代碼",
    },
    {
      field: "BANK_NAME",
      width: "160px",
      header: "銀行名稱",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8, 11];
  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  const searchHookForm = useForm();
  const searchData = searchHookForm.watch("searchData");

  const editRow = masterHookForm.watch("editRow");
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});

  //(開啟批次儲存時必要)
  const masterBatchHookForm = useForm();
  const masterBatchEditRowsHook = useFieldArray({
    control: masterBatchHookForm.control,
    name: "editRows",
  });

  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {},
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: () => {},
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: () => {},

    searched_error: () => {},
    quModalInited: (a_arg) => {
      let BANK_CODE = nvl(a_arg.oldRow["BANK_CODE"], "");
      searchHookForm.setValue("searchData.BANK_NO", BANK_CODE.substring(0, 3));
      searchHookForm.setValue("searchData.BRANCH_NO", BANK_CODE.substring(3));
      searchHookForm.setValue("searchData.BRANCH_NN", "");
      events.doSearch();
    },
    editing: (a_arg) => {
      a_arg.cancel = true;
    },
  };

  return (
    <>
      <Q_Layout
        title={`查詢銀行程式`}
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
              name="searchData.BANK_NO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className={`control-label `}>銀行</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_BANK_NO}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.BRANCH_NO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label">分行代碼</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                    />{" "}
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.BRANCH_NN"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1 control-title">
                    <label className="control-label">分行名稱</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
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
        </Q_Layout.panelMaster>
      </Q_Layout>
    </>
  );
};

export default Index;
