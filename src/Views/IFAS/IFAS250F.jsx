/**
 * 程式名稱：資產資料查詢(使用程式:IFAL020F)
 * 系統代號：IFAS250F
 * 作    者：湯雅筑
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import DropDown from "../../Component/DropDown";
import { nvl } from "../../Common/Function";
import { Checkbox } from "../../Component/Checkbox";
import NavButton from "../../Component/NavButton";
import { faCheckSquare } from "@fortawesome/free-solid-svg-icons";
import { useEffect } from "react";

const Index = () => {
  const progNo = "FNJ0190Q";

  const columnDefs = [
    {
      field: "FTICTI_CHK",
      width: "50px",
      header: "選擇",
      itemTemplate: (rawData, rowIdx) => {
        return (
          <Controller
            control={masterHookForm.control}
            key={rawData.ROWSEQ}
            name={`editRows[${rowIdx}].FTICTI_CHK`}
            render={({ field }) => (
              <div className="flex flex-wrap">
                <div className="w-full md:w-full">
                  <Checkbox
                    value={field.value}
                    selectedValue={field.value}
                    trueValue="Y"
                    falseValue="N"
                    onChange={(e) => {
                      field.onChange(e);
                      onSel(e, rawData, rowIdx);
                    }}
                  />
                </div>
              </div>
            )}
          />
        );
      },
    },
    { field: "FPPTYACQD_KIND_C", width: "120px", header: "財產類別" },
    { field: "FPPTYACQD_NO", width: "120px", header: "資產編號" },
    { field: "FPPTYACQD_SEQ", width: "80px", header: "序號" },
    { field: "FPPTYACQD_NA", width: "200px", header: "品名" },
    { field: "FPPTYACQD_DATE", width: "120px", header: "取得日期" },
    { field: "FPPTYACQD_SPECS", width: "300px", header: "規格" },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8, 11, 22];
  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  const searchHookForm = useForm();
  const searchData = searchHookForm.watch("searchData");

  const editRow = masterHookForm.watch("editRow");
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState([]);
  //(開啟批次儲存時必要)
  const masterBatchHookForm = useForm();
  const masterBatchEditRowsHook = useFieldArray({
    control: masterBatchHookForm.control,
    name: "editRows",
  });

  const option_FPPTYREDM_RESO = [
    { KEY: "1", DESC: "1.出售" },
    { KEY: "2", DESC: "2.報廢" },
    { KEY: "3", DESC: "3.移出" },
    { KEY: "4", DESC: "4.盤虧" },
  ];

  const events = {
    quModalInited: (a_arg) => {
      searchHookForm.setValue(
        "searchData.HOP_ID",
        nvl(a_arg.oldRow["HOP_ID"], "")
      );
      events.doSearch();
    },
    updateModalSelection: (a_arg) => {
      a_arg.selection = selection;
    },
  };

  const handleSelectCheckBoxAll = () => {
    const allSelected = rowData.every((row) =>
      selection.some((item) => item.HOP_ID === row.HOP_ID)
    );
    if (allSelected) {
      // 如果當前頁面已經是全選狀態，則從 selection 中移除這一頁的所有 rowData
      setSelection((prevSelection) =>
        prevSelection.filter(
          (item) => !rowData.some((row) => row.HOP_ID === item.HOP_ID)
        )
      );
    } else {
      // 如果當前頁面不是全選狀態，則將這一頁的所有 rowData 添加到 selection 中
      setSelection((prevSelection) => [
        ...prevSelection,
        ...rowData.filter(
          (row) => !prevSelection.some((item) => item.HOP_ID === row.HOP_ID)
        ),
      ]);
    }
  };

  //勾選事件
  const onSel = function (e, rawData) {
    if (e == "Y") {
      setSelection((prevSelection) => [...prevSelection, rawData]);
    } else {
      setSelection((prevSelection) =>
        prevSelection.filter((item) => item.HOP_ID !== rawData.HOP_ID)
      );
    }
  };
  useEffect(() => {
    const editRows = masterHookForm.getValues("editRows");
    if (editRows) {
      const resetEditRows = rowData.map((row, idx) => {
        const selected = selection.find((item) => item.HOP_ID === row.HOP_ID);
        return selected ? { ...editRows[idx], FTICTI_CHK: "Y" } : {};
      });
      masterHookForm.reset({ editRows: resetEditRows });
    }
  }, [rowData, selection, masterHookForm]);

  return (
    <>
      <Q_Layout
        title={`資產資料查詢(IFAS250F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        events={events}
        setOpData={setOpData}
        setRowData={setRowData}
      >
        <Q_Layout.leftNavBtn>
          <NavButton
            text={"全選"}
            icon={faCheckSquare}
            func={handleSelectCheckBoxAll}
          />
        </Q_Layout.leftNavBtn>
        <Q_Layout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.NO"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-4 md:col-span-3 xl:col-span-2 control-title">
                    <label className={`control-label `}>資產編號</label>
                  </div>
                  <div className="col-span-4 md:col-span-3 xl:col-span-2">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={option_FPPTYREDM_RESO}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.NA"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label htmlFor="searchData.NA" className="control-label">
                      資產名稱
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <Input
                      id={"searchData.NA"}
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
