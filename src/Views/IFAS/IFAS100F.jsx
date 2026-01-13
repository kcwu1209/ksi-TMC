/**
 * 程式名稱：基金別查詢程式(目前運用:COFAA031F)
 * 系統代號：IFAS100F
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

const Index = (props) => {
  const progNo = "IFAS100F";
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
      console.log(QuModalContext);

      quModalCallbackedEvent({
        data: rowData,
        index: rowIdx,
        dst: sender,
        oldRow: rowData,
      });
      setShow(false); //選擇後關閉視窗
    }
  };

  const columnDefs = [
    {
      field: "",
      width: "50px",
      header: isMultiSelect ? "" : "選取",
      selectable: isMultiSelect,
      itemTemplate: (rawData, rowIdx) => {
        return (
          <div className="flex justify-center">
            <button
              className="flex items-center"
              onClick={() => handleRowSelect(rawData, rowIdx)}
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
      field: "AFUND_FUND",
      width: "100px",
      header: "基金別代碼",
    },
    {
      field: "AFUND_NAME",
      width: "250px",
      header: "基金別名稱",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [11];
  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  const editRow = masterHookForm.watch("editRow");
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});

  const events = {
    inited: () => {},
    searching: () => {},
    searched: () => {},
    searched_error: () => {},
    quModalInited: () => {
      events.doSearch();
    },
  };

  return (
    <>
      <Q_Layout
        title={`基金別查詢程式(IFAS100F)`}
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
              name="searchData.YEAR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-1 control-title">
                    <label className="control-label">年度</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 pl-1">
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
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-2 control-title">
                    <label className="control-label">基金別代碼</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-2 pl-1">
                    <Input value={value} setValue={onChange} type="text" />
                  </div>
                </>
              )}
            />

            <Controller
              control={masterHookForm.control}
              name="searchData.FUND_NM"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-2 control-title">
                    <label className="control-label">基金別名稱</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-4 xl:col-span-2 pl-1">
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
