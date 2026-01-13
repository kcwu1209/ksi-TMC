/**
 * 程式名稱：9.1.24 基本資料拷貝
 * 系統代號：IFAA240F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useEffect } from "react";
import Q_Layout from "../../Layout/Q_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import DropDown from "../../Component/DropDown";
import { DatePicker } from "../../Component/Calendar";
import { isEmpty } from "../../Common/Function";
import { Checkbox } from "../../Component/Checkbox";
import { newDeltaQuOther } from "../../assets/js/common";
import { doQuOther, doRefreshOpData } from "../../Common/Const";

const Index = () => {
  const progNo = "IFAA240F";

  const columnDefs = [
    {
      field: "CHK",
      width: "50px",
      header: "選取",
      itemTemplate: (rawData, rowIdx) => {
        return (
          <Controller
            control={masterBatchHookForm.control}
            key={masterBatchEditRowsHook.fields[rowIdx]?.id}
            name={`editRows[${rowIdx}].CHK`}
            render={({ field: { onChange, value } }) => {
              value = value ?? "0";

              return (
                <div className="flex flex-wrap">
                  <div className="w-full md:w-w-full">
                    <Checkbox
                      value={value}
                      selectedValue={value}
                      trueValue={"Y"}
                      falseValue={"N"}
                      onChange={onChange}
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
      field: "FUND_NAME",
      width: "450px",
      header: "機關名稱",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8];
  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  //(開啟批次儲存時必要)
  const masterBatchHookForm = useForm();
  const masterBatchEditRowsHook = useFieldArray({
    control: masterBatchHookForm.control,
    name: "editRows",
  });
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();
  const searchData = searchHookForm.getValues("searchData");
  const editRow = masterHookForm.watch("editRow");
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});

  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      events.doSearch();
      masterHookForm.setValue("searchData.S_FUND", "000");
      clearALL();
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
    searched: () => {},

    searched_error: () => {},
  };

  //下拉：年度→基金別
  const chgFund = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_FUND";
    l_delta.oldRow["YEAR"] = masterHookForm.getValues("searchData.S_YEAR");
    doQuOther(progNo, l_delta)
      .then((result) => {
        const updatedOpData = {
          ...opData,
          QL_FUND: result.GET_FUND,
        };
        setOpData(updatedOpData);
        // opData.QL_FUND = result.GET_FUND;
        // masterHookForm.setValue("searchData.S_FUND", opData.QL_FUND[0].KEY);
        //判斷下拉是否有資料、原選取值是否還可選
        if (
          updatedOpData.QL_FUND != "" &&
          updatedOpData.QL_FUND.filter(
            (item) => item.KEY === masterHookForm.getValues("searchData.S_FUND")
          ) == null
        ) {
          //預設帶入第一筆
          masterHookForm.setValue(
            "searchData.S_FUND",
            updatedOpData.QL_FUND[0].KEY
          );
        } else if (updatedOpData.QL_FUND != "") {
          //預設帶入第一筆
          masterHookForm.setValue(
            "searchData.S_FUND",
            updatedOpData.QL_FUND[0].KEY
          );
        }
        // opData.QL_FUND = result.GET_ORGAN;
        // masterHookForm.setValue("searchData.S_FUND", opData.QL_FUND[0].KEY);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  //全選
  const doALL = (e) => {
    if (e == 0) {
      for (let i = 0; i <= 17; i++) {
        masterHookForm.setValue(`searchData.ITEM${i}`, "1");
        //$scope.searchData["ITEM" + i] = true;
      }
    } else if (e == 1) {
      const updatedData = rowData.map((row) => ({
        ...row,
        CHK: "Y",
      }));
      setRowData(updatedData);
      //     for (let i = 0; i < $scope.gridMasterData.length; i++) {
      //         $scope.gridMasterData[i].CHK = "Y";
      //     }
    }
  };

  //取消全選
  const clearALL = (e) => {
    if (e == 0) {
      for (var i = 0; i <= 17; i++) {
        masterHookForm.setValue(`searchData.ITEM${i}`, "0");
        // $scope.searchData["ITEM" + i] = false;
      }
    } else if (e == 1) {
      const updatedData = rowData.map((row) => ({
        ...row,
        CHK: "N",
      }));
      setRowData(updatedData);
      //   for (var i = 0; i < $scope.gridMasterData.length; i++) {
      //     $scope.gridMasterData[i].CHK = "N";
      //   }
    }
  };

  //--開始拷貝
  const doCopyData = () => {
    let hasItem = false;
    let selectItem = [];
    let obj = {};
    for (let i = 1; i <= 17; i++) {
      if (masterHookForm.getValues(`searchData.ITEM${i}`) == "1") {
        hasItem = true;
        obj["ITEM" + i] = "Y";
        selectItem.push(obj);
      } else {
        obj["ITEM" + i] = "N";
        selectItem.push(obj);
      }
    }
    if (!hasItem) {
      swal.fire("請選擇拷貝項目", "", "warning");
      return;
    }
    if (isEmpty(masterHookForm.getValues("searchData.S_YEAR"))) {
      swal.fire("年度輸入錯誤,請輸入三碼年度,不足碼前面必須補0", "", "warning");
      return;
    }
    if (isEmpty(masterHookForm.getValues("searchData.S_FUND"))) {
      swal.fire("請選擇拷貝基金別", "", "warning");
      return;
    }

    let selectFund = [];

    for (let i = 0; i < rowData.length; i++) {
      if (masterBatchHookForm.getValues(`editRows[${i}].CHK`) == "Y") {
        selectFund.push(rowData[i].AFUND_FUND);
      }
    }

    let funds = "";
    for (let i = 0; i < selectFund.length; i++) {
      if (i != selectFund.length - 1 && i == 0) {
        funds = selectFund[i] + ",";
      } else if (i != selectFund.length - 1) {
        funds = funds + selectFund[i] + ",";
      } else if (i == selectFund.length - 1) {
        funds = funds + selectFund[i];
      }
    }

    if (isEmpty(funds)) {
      swal.fire("請選擇拷貝機關", "", "warning");
      return;
    }
    let l_delta = newDeltaQuOther();
    l_delta.name = "DO_CHECK"; //指定那一個查詢
    l_delta.oldRow["ITEMS"] = selectItem;
    l_delta.oldRow["FUNDS"] = funds;
    l_delta.oldRow["YEAR"] = masterHookForm.getValues("searchData.S_YEAR");
    l_delta.oldRow["FUND"] = masterHookForm.getValues("searchData.S_FUND");
    doQuOther(progNo, l_delta).then((result) => {
      if (result != null) {
        if (result.num > 0) {
          swal
            .fire({
              title: "資料已存在,繼續執行資料將先移除後重新生成!",
              text: "",
              icon: "info",
              showCancelButton: true,
              confirmButtonText: "確定",
              cancelButtonText: "取消",
            })
            .then(
              (result) => {
                if (result.isConfirmed) {
                  let l_delta_delete = newDeltaQuOther();
                l_delta_delete.name = "DO_COPY"; //指定那一個查詢
                l_delta_delete.oldRow["ITEMS"] = selectItem;
                l_delta_delete.oldRow["FUNDS"] = funds;
                l_delta_delete.oldRow["YEAR"] =
                  masterHookForm.getValues("searchData.S_YEAR");
                l_delta_delete.oldRow["FUND"] =
                  masterHookForm.getValues("searchData.S_FUND");
                doQuOther(progNo, l_delta_delete).then((result) => {
                  if (result.message != "") {
                    if (result.message == "完成")
                      swal.fire(result.message, "", "success");
                    else swal.fire(result.message, "", "error");
                  }
                });
                }
                
              }
              // function (dismiss) {
              //   if (dismiss === "cancel" || dismiss === "close") {
              //     a_arg.cancel = true;
              //     return;
              //   }
              // }
            )
            .catch(swal.noop);
        } else if (result.num == 0) {
          let l_delta_delete = newDeltaQuOther();
          l_delta_delete.name = "DO_COPY"; //指定那一個查詢
          l_delta_delete.oldRow["ITEMS"] = selectItem;
          l_delta_delete.oldRow["FUNDS"] = funds;
          l_delta_delete.oldRow["YEAR"] =
            masterHookForm.getValues("searchData.S_YEAR");
          l_delta_delete.oldRow["FUND"] =
            masterHookForm.getValues("searchData.S_FUND");
          doQuOther(progNo, l_delta_delete)
            .then((result) => {
              if (result.message != "") {
                if (result.message == "完成")
                  swal.fire(result.message, "", "success");
                else swal.fire(result.message, "", "error");
              }
            })
            // .then( (dismiss)=> {
            //   if (dismiss === "cancel" || dismiss === "close") {
            //     a_arg.cancel = true;
            //     return;
            //   }
            // })
            .catch(swal.noop);
        }
      }
    });
  };

  //監聽資料(顯示明細資料)
  useEffect(() => {
    masterBatchHookForm.reset({
      editRows: rowData,
    });
  }, [rowData]);

  return (
    <>
      <Q_Layout
        title={`9.1.24 基本資料拷貝(IFAA240F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        events={events}
        setOpData={setOpData}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
        <Q_Layout.rightNavBtn>
          {
            <>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title pr-1"
                }
              >
                <button className={"web-btn btn-main"} onClick={() => doALL(0)}>
                  <span>全選</span>
                </button>
              </div>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => clearALL(0)}
                >
                  <span>取消全選</span>
                </button>
              </div>
              <div
                className={
                  "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title pr-1"
                }
              >
                <button
                  className={"web-btn btn-main"}
                  onClick={() => doCopyData()}
                >
                  <span>開始拷貝</span>
                </button>
              </div>
            </>
          }
        </Q_Layout.rightNavBtn>
        <Q_Layout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="searchData.S_YEAR"
              rules={{
                required: { value: false, message: "【資料年度】不可空白!" },
                maxLength: { value: 15, message: "超過15字" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className={`control-label `}>資料年度</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => chgFund()}
                      data={opData.QL_YEAR}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="searchData.S_FUND"
              rules={{
                required: { value: false, message: "【由單位】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label">由單位</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_FUND}
                    />
                  </div>
                </>
              )}
            />
          </div>

          <div
            className="panel bg-white text-gray-800 w-[100%] rounded mb-1"
            style={{ border: "1px solid #678a74" }}
          >
            <div
              className="panel bg-gray-100 py-2 px-9 rounded"
              style={{ borderBottom: "1px solid #ddd" }}
            >
              拷貝項目
            </div>
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM1"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pl-1 pt-1">
                      <Checkbox
                        text="用途別科目"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM2"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pt-1">
                      <Checkbox
                        text="會計科目及會計科目設定"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM3"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pt-1">
                      <Checkbox
                        text="餘絀撥補表及現金流量表公式設定"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
            </div>

            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM4"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pl-1 pt-1">
                      <Checkbox
                        text="５年來主要營運項目分析表公式設定"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM5"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pt-1">
                      <Checkbox
                        text="業務計畫執行情形摘要表公式設定"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM6"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pt-1">
                      <Checkbox
                        text="銀行及部門代碼"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
            </div>

            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM7"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pl-1 pt-1">
                      <Checkbox
                        text="任用別代碼"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM8"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pt-1">
                      <Checkbox
                        text="聘用別代碼"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM9"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pt-1">
                      <Checkbox
                        text="員額種類代碼"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
            </div>

            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM10"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pl-1 pt-1">
                      <Checkbox
                        text="折舊項目代碼"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM11"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pt-1">
                      <Checkbox
                        text="職稱代碼"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM12"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pt-1">
                      <Checkbox
                        text="車輛種類代碼"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
            </div>

            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM13"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pl-1 pt-1">
                      <Checkbox
                        text="補辦預算計畫種類代碼"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM14"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pt-1">
                      <Checkbox
                        text="管制及統計項目"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM15"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pt-1">
                      <Checkbox
                        text="系統參數（科目）"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
            </div>

            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM16"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-4 pl-1 pt-1">
                      <Checkbox
                        text="批次列印"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
              <Controller
                control={masterHookForm.control}
                name="searchData.ITEM17"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-1 xl:col-span-8 pt-1">
                      <Checkbox
                        text="會計事項"
                        trueValue={"1"}
                        falseValue={"0"}
                        onChange={onChange}
                        selectedValue={value}
                      />
                    </div>
                  </>
                )}
              />
            </div>
          </div>
          <div className="grid grid-cols-12 mb-1">
            <div
              className={
                "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 control-title pr-1"
              }
            >
              <button className={"web-btn btn-main"} onClick={() => doALL(1)}>
                <span>全選</span>
              </button>
            </div>
            <div
              className={
                "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 control-title pr-1"
              }
            >
              <button
                className={"web-btn btn-main"}
                onClick={() => clearALL(1)}
              >
                <span>取消全選</span>
              </button>
            </div>
          </div>
        </Q_Layout.panelMaster>
      </Q_Layout>
    </>
  );
};

export default Index;
