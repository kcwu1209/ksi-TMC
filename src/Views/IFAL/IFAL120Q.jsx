/**
 * 程式名稱：資產主檔查詢(使用程式IFAL020F IFAL120F)
 * 系統代號：IFAL120Q
 * 作    者：陳鉦
 * 日    期：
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
  const progNo = "IFAL110F";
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
    if (rowData && rowData.LKIND_KIND_NO5) {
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
      field: "LAST_NO",
      width: "200px",
      header: "資產編號",
    },
    {
      field: "LAST_NA",
      width: "150px",
      header: "資產名稱",
    },
    {
      field: "LAST_KEEP_DEPT",
      width: "120px",
      header: "保管部門",
    },
    {
      field: "LAST_KEEP_NA",
      width: "120px",
      header: "保管人",
    },
    {
      field: "LAST_USE_DEPT",
      width: "120px",
      header: "使用部門",
    },
    {
      field: "LAST_LOCATION",
      width: "120px",
      header: "存放地點",
    },
    {
      field: "LAST_PLACE",
      width: "120px",
      header: "存放位置",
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

  const { inittialValue } = useContext(QuModalContext);
  // if (inittialValue) {
  //   console.log("val:", inittialValue);
  // }

  const events = {
    inited: () => {},
    searching: () => {},
    searched: () => {},
    searched_error: () => {},
    quModaling: () => {},
    quModalInited: (a_arg) => {
      masterHookForm.setValue(
        "searchData.LAST_CMP",
        nvl(a_arg.oldRow["LAST_CMP"], "")
      );
      GET_ACT_YEAR(a_arg.oldRow["LAST_CMP"]); //初始化刷新年月
    },
  };

  //刷新下拉 - 保管人員
  const GET_LAST_KEEP_ID = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_ASSET_PERSONDL";
    l_delta.oldRow["LAST_CMP"] = searchData.LAST_CMP;
    l_delta.oldRow["LAST_KEEP_DEPT"] = searchData.LCD_KEEP_DEPT;
    doQuOther(progNo, l_delta)
      .then((result) => {
        const updatedOpData = {
          ...opData,
          DL_ASSET_PERSONDL: result.DL_ASSET_PERSONDL,
        };
        setOpData(updatedOpData);
        if (
          updatedOpData.DL_ASSET_PERSONDL.length !== 0 &&
          !updatedOpData.DL_ASSET_PERSONDL.find(
            (item) => item.KEY === searchData.LAST_KEEP_ID
          )
        ) {
          masterHookForm.setValue(
            "searchData.LAST_KEEP_ID",
            updatedOpData.DL_ASSET_PERSONDL[0].KEY
          );
        } else if (searchData.LAST_KEEP_ID == null) {
          masterHookForm.setValue(
            "searchData.LAST_KEEP_ID",
            updatedOpData.DL_ASSET_PERSONDL[0].KEY
          );
        }
        masterHookForm.trigger();
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //刷新年月
  const GET_ACT_YEAR = (cmp) => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_ACT_YEAR";
    l_delta.oldRow["FUND_NO"] = cmp;
    doQuOther(progNo, l_delta)
      .then((result) => {
        console.log(result);
        masterHookForm.setValue(
          "searchData.LAST_YYYYMM",
          result.rtn_Row.ACT_YEAR
        );
      })
      .catch((error) => {
        console.log(error);
      });
  };

  return (
    <>
      <Q_Layout
        title={` 資產主檔查詢`}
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
              name="searchData.LAST_CMP"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                    <label className={`control-label`}>單位別</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.DL_LAST_CMP ?? []}
                      onChange={() => GET_ACT_YEAR()}
                      disabled
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.LAST_YYYYMM"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                    <label className={`control-label`}>年月</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.LAST_USE_DEPT"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 control-title whitespace-nowrap">
                    <label className={`control-label`}>使用部門</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.DL_LAST_USE_DPDNO ?? []}
                      clearable
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.LCD_KEEP_DEPT"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title whitespace-nowrap">
                    <label className={`control-label`}>保管部門</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.DL_LAST_KEEP_DPD ?? []}
                      onChange={() => GET_LAST_KEEP_ID()}
                      clearable
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.LAST_KEEP_ID"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                    <label className={`control-label`}>保管人</label>
                  </div>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData.DL_ASSET_PERSONDL ?? []}
                      clearable
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.LAST_NA"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title whitespace-nowrap">
                    <label className={`control-label`}>資產名稱</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-10">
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
