/**
 * 程式名稱：程式代碼查詢程式
 * 系統代號：IFAS090F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useContext, useState } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import { useForm, Controller } from "react-hook-form";
import DropDown from "../../Component/DropDown";
import Input from "../../Component/Input";
import { QuModalContext } from "../../Component/QuModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons/faDownload";
import { nvl } from "../../Common/Function";

const Index = (props) => {
  const progNo = "IFAS090F";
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
    if (rowData && rowData.ID) {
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
      field: "ID",
      width: "100px",
      header: "ID",
    },
    {
      field: "UP_PROG_NA",
      width: "150px",
      header: "上目錄",
    },
    {
      field: "PROG_NO",
      width: "100px",
      header: "程式代碼",
    },
    {
      field: "PROG_NA",
      width: "250px",
      header: "程式名稱",
    },
    {
      field: "SYS_ID",
      width: "100px",
      header: "系統代碼",
    },
    {
      field: "SYS_ID_C",
      width: "200px",
      header: "系統別",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [11];
  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  const searchHookForm = useForm();
  const searchData = masterHookForm.watch("searchData", {});
  const editRow = masterHookForm.watch("editRow");
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});

  const { inittialValue } = useContext(QuModalContext);
  if (inittialValue) {
    console.log("val:", inittialValue);
  }

  const events = {
    inited: (a_arg) => {},
    searching: () => {},
    searched: () => {},
    searched_error: () => {},
    quModalInited: (a_arg) => {
      masterHookForm.setValue("searchData.ID", nvl(a_arg.oldRow["ID"], ""));
      masterHookForm.setValue(
        "searchData.PROG_NO",
        nvl(a_arg.oldRow["PROG_NO"], "")
      );
      masterHookForm.setValue(
        "searchData.PROG_NA",
        nvl(a_arg.oldRow["PROG_NA"], "")
      );
      masterHookForm.setValue(
        "searchData.SYS_ID",
        nvl(a_arg.oldRow["SYS_ID"], "")
      );

      events.doSearch();
    },
    quModaling: (a_arg) => {
      console.log(a_arg);
    },
  };

  return (
    <>
      <Q_Layout
        title={`程式代碼查詢程式(COFAJ009F)`}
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
              name="searchData.NO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-1 control-title">
                    <label className="control-label">程式代碼</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 pl-1">
                    <Input value={value} setValue={onChange} type="text" />
                  </div>
                </>
              )}
            />

            <Controller
              control={masterHookForm.control}
              name="searchData.PROG_NA"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-2 control-title">
                    <label className="control-label">程式名稱</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-2 pl-1">
                    <Input value={value} setValue={onChange} type="text" />
                  </div>
                </>
              )}
            />

            <Controller
              control={masterHookForm.control}
              name="searchData.SYS_ID"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-2 control-title">
                    <label className="control-label">系統代碼</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-2 pl-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.COMSYS_ID}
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
