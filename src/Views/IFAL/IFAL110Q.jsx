/**
 * 程式名稱：資產類別查詢
 * 系統代號：IFAL110Q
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
  const progNo = "IFAL110Q";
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
      field: "LKIND_KIND_NO5",
      width: "350px",
      header: "資產編號",
    },
    {
      field: "LKIND_KIND_NA5",
      width: "250px",
      header: "資產類別名稱",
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
    quModalInited: () => {},
    quModaling: () => {},
  };

  /**
   * 共用的層級取得函式
   * @param {Object} params - 參數物件
   * @param {string} params.deltaName - delta 的 name
   * @param {string} params.oldRowKey - delta.oldRow 要設定的 key
   * @param {string} params.oldSearchKey - searchData 中對應的 key (給 oldRow 取值)
   * @param {string} params.dataKey - 回傳的 opData 資料 key，同時也當作 form 欄位名稱
   */
  const getLevel = ({ deltaName, oldRowKey, oldSearchKey, dataKey }) => {
    // 建立一個新的 delta 物件
    let l_delta = newDeltaQuOther();
    l_delta.name = deltaName;
    // 用上一層選取的值設定舊層值
    l_delta.oldRow[oldRowKey] = searchData[oldSearchKey];
    doQuOther(progNo, l_delta)
      .then((result) => {
        // 將回傳結果更新到 opData 中
        const updatedOpData = {
          ...opData,
          [dataKey]: result[dataKey],
        };

        setOpData(updatedOpData);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const GET_LEVEL2 = () =>
    getLevel({
      deltaName: "CHG_KASKNDM_NO_LEVEL2",
      oldRowKey: "LEVEL1_KIND",
      oldSearchKey: "KASKNDM_NO_LEVEL1",
      dataKey: "KASKNDM_NO_LEVEL2",
    });

  const GET_LEVEL3 = () =>
    getLevel({
      deltaName: "CHG_KASKNDM_NO_LEVEL3",
      oldRowKey: "LEVEL2_KIND",
      oldSearchKey: "KASKNDM_NO_LEVEL2",
      dataKey: "KASKNDM_NO_LEVEL3",
    });

  const GET_LEVEL4 = () =>
    getLevel({
      deltaName: "CHG_KASKNDM_NO_LEVEL4",
      oldRowKey: "LEVEL3_KIND",
      oldSearchKey: "KASKNDM_NO_LEVEL3",
      dataKey: "KASKNDM_NO_LEVEL4",
    });

  const GET_LEVEL5 = () =>
    getLevel({
      deltaName: "CHG_KASKNDM_NO_LEVEL5",
      oldRowKey: "LEVEL4_KIND",
      oldSearchKey: "KASKNDM_NO_LEVEL4",
      dataKey: "KASKNDM_NO_LEVEL5",
    });

  // 第一層: 當 searchData.KASKNDM_NO_LEVEL1 為空時，清除第二層到第五層
  const level1Value = masterHookForm.watch("searchData.KASKNDM_NO_LEVEL1");
  useEffect(() => {
    if (!level1Value) {
      masterHookForm.setValue("searchData.KASKNDM_NO_LEVEL2", "");
      masterHookForm.setValue("searchData.KASKNDM_NO_LEVEL3", "");
      masterHookForm.setValue("searchData.KASKNDM_NO_LEVEL4", "");
      masterHookForm.setValue("searchData.KASKNDM_NO_LEVEL5", "");
      setOpData((prev) => ({
        ...prev,
        KASKNDM_NO_LEVEL2: [],
        KASKNDM_NO_LEVEL3: [],
        KASKNDM_NO_LEVEL4: [],
        KASKNDM_NO_LEVEL5: [],
      }));
    }
  }, [level1Value]);

  // 第二層: 當 searchData.KASKNDM_NO_LEVEL2 為空時，清除第三層到第五層
  const level2Value = masterHookForm.watch("searchData.KASKNDM_NO_LEVEL2");
  useEffect(() => {
    if (!level2Value) {
      masterHookForm.setValue("searchData.KASKNDM_NO_LEVEL3", "");
      masterHookForm.setValue("searchData.KASKNDM_NO_LEVEL4", "");
      masterHookForm.setValue("searchData.KASKNDM_NO_LEVEL5", "");
      setOpData((prev) => ({
        ...prev,
        KASKNDM_NO_LEVEL3: [],
        KASKNDM_NO_LEVEL4: [],
        KASKNDM_NO_LEVEL5: [],
      }));
    }
  }, [level2Value]);

  // 第三層: 當 searchData.KASKNDM_NO_LEVEL3 為空時，清除第四層與第五層
  const level3Value = masterHookForm.watch("searchData.KASKNDM_NO_LEVEL3");
  useEffect(() => {
    if (!level3Value) {
      masterHookForm.setValue("searchData.KASKNDM_NO_LEVEL4", "");
      masterHookForm.setValue("searchData.KASKNDM_NO_LEVEL5", "");
      setOpData((prev) => ({
        ...prev,
        KASKNDM_NO_LEVEL4: [],
        KASKNDM_NO_LEVEL5: [],
      }));
    }
  }, [level3Value]);

  // 第四層: 當 searchData.KASKNDM_NO_LEVEL4 為空時，清除第五層
  const level4Value = masterHookForm.watch("searchData.KASKNDM_NO_LEVEL4");
  useEffect(() => {
    if (!level4Value) {
      masterHookForm.setValue("searchData.KASKNDM_NO_LEVEL5", "");
      setOpData((prev) => ({
        ...prev,
        KASKNDM_NO_LEVEL5: [],
      }));
    }
  }, [level4Value]);

  return (
    <>
      <Q_Layout
        title={` 資產類別查詢`}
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
              name="searchData.KASKNDM_NO_LEVEL1"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                    <label className={`control-label`}>第一層</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.KASKNDM_NO_LEVEL1}
                      onChange={() => GET_LEVEL2()}
                      clearable
                      filterable
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.KASKNDM_NO_LEVEL2"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                    <label className={`control-label`}>第二層</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.KASKNDM_NO_LEVEL2}
                      onChange={() => GET_LEVEL3()}
                      clearable
                      filterable
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.KASKNDM_NO_LEVEL3"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                    <label className={`control-label`}>第三層</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.KASKNDM_NO_LEVEL3}
                      onChange={() => GET_LEVEL4()}
                      clearable
                      filterable
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.KASKNDM_NO_LEVEL4"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                    <label className={`control-label`}>第四層</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.KASKNDM_NO_LEVEL4}
                      onChange={() => GET_LEVEL5()}
                      clearable
                      filterable
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.KASKNDM_NO_LEVEL5"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
                    <label className={`control-label`}>第五層</label>
                  </div>
                  <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.KASKNDM_NO_LEVEL5}
                      clearable
                      filterable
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
