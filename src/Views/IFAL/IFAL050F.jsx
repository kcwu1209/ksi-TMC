/**
 * 程式名稱：資產借出入作業
 * 系統代號：IFAL050F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
// Layout
import MLayout from "../../Layout/M_Layout";
// Ｃommon
import swal from "../../Common/SweetAlert";
import { KsiEnum } from "../../Common/Config";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { IsRequired, isEmpty } from "../../Common/Function";
// Component
import Input from "../../Component/Input";
import DropDown from "../../Component/DropDown";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { DatePicker } from "../../Component/Calendar";

const Index = () => {
  //(必要)程式代碼
  const progNo = "IFAL050F";

  //(必要)定義Grid欄位內容
  const columnDefs = [
    {
      field: "FLENNBOR_DATE_C",
      width: "100px",
      header: "借出入日期",
    },
    {
      field: "FLENNBOR_KIND_C",
      width: "100px",
      header: "資產類別",
    },
    {
      field: "FLENNBOR_NO",
      width: "100px",
      header: "資產編號",
    },
    {
      field: "FLENNBOR_SEQ",
      width: "60px",
      header: "序號",
    },
    {
      field: "FLENNBOR_NA",
      width: "200px",
      header: "品名",
    },
    {
      field: "FLENNBOR_PTDEPT_C",
      width: "200px",
      header: "保管部門",
    },
    {
      field: "FLENNBOR_TNO",
      width: "200px",
      header: "對象",
    },
    {
      field: "FLENNBOR_RDATE_C",
      width: "100px",
      header: "預定歸還日",
    },
    {
      field: "FLENNBOR_OVERDUE_C",
      width: "80px",
      header: "逾期",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11];

  // (選) 目前opData 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status  set方法必須傳入MDLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  const statusRef = useRef(KsiEnum.status.browse);
  const setStatusRef = (value) => {
    statusRef.current = value;
  };
  //(必要) hookform
  const masterHookForm = useForm();
  //(必要) hookform
  const searchHookForm = useForm();
  const [selection, setSelection] = useState({});
  const editRow = masterHookForm.watch("editRow");
  const searchData = searchHookForm.watch("searchData");

  //這裡是抓搜尋值
  const [FLENNBOR_FUND, setFLENNBOR_FUND] = useState("");
  const [FLENNBOR_SEQ, setFLENNBOR_SEQ] = useState("");
  const [FLENNBOR_FUND_NM, setFLENNBOR_FUND_NM] = useState("");
  const [FLENNBOR_NO_S, setFLENNBOR_NO_S] = useState("");
  const [FLENNBOR_NO_E, setFLENNBOR_NO_E] = useState("");
  const [FLENNBOR_DATE_S, setFLENNBOR_DATE_S] = useState("");
  const [FLENNBOR_DATE_E, setFLENNBOR_DATE_E] = useState("");

  const [MasterClassOut, setMasterClassOut] = useState({
    isPaging: null,
    isNoDataFirstLoad: null,
    emptyRow: {},
    noCopyField: null,
    noEditField: new Array(),
    noEditButInsertField: [],
    notNullField: [],
    details: null,
    searchData: {},
    totalCount: null,
    masterData: [],
    opData: {},
  });

  //借出入別 1.借出  2.借入
  const DL_FLENNBOR_LENBOR = [
    {
      KEY: "1",
      DESC: "1.借出",
    },
    {
      KEY: "2",
      DESC: "2.借入",
    },
  ];

  //逾期與否 0.否  1.是(逾期)
  const DL_FLENNBOR_OVERDUE = [
    {
      KEY: "1",
      DESC: "1.是",
    },
    {
      KEY: "0",
      DESC: "0.否",
    },
  ];

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      setFLENNBOR_FUND(a_arg.searchData.FLENNBOR_FUND);
      //更新顯示單位
      setFLENNBOR_FUND_NM(
        a_arg.opData.QL_FLENNBOR_FUND.filter(
          (item) => item.KEY === a_arg.searchData.FLENNBOR_FUND
        )[0].DESC
      );
    },
    scrolled: (a_arg) => {
      GET_FLENNBOR_SEQ1(a_arg);
      GET_DL_FLENNBOR_PTDEPT1(a_arg);
      GET_DL_FLENNBOR_KIND1(a_arg);
      GET_DL_FLENNBOR_NO1(a_arg);
    },
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
      //查詢條件顯示
      setFLENNBOR_FUND(searchData?.FLENNBOR_FUND);
      setFLENNBOR_DATE_S(searchData?.FLENNBOR_DATE_S);
      setFLENNBOR_DATE_E(searchData?.FLENNBOR_DATE_E);

      setFLENNBOR_FUND_NM(
        opData.DL_FLENNBOR_FUND.filter(
          (item) => item.KEY === searchData.FLENNBOR_FUND
        )[0].DESC
      );
    },
    searching: () => {},
    searched_error: () => {},
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {
      const l_dt_y = (new Date().getFullYear() - 1911).toString();
      const l_dt_m = (new Date().getMonth() + 1).toString().padStart(2, "0");
      const l_dt_d = new Date().getDate().toString().padStart(2, "0");
      masterHookForm.setValue(
        "editRow.FLENNBOR_DATE",
        `${l_dt_y}${l_dt_m}${l_dt_d}`
      );
      masterHookForm.setValue("editRow.FLENNBOR_NA", "");
      masterHookForm.setValue("editRow.FLENNBOR_SPECS", "");

      masterHookForm.setValue(
        "editRow.FLENNBOR_RDATE",
        `${l_dt_y}${l_dt_m}${l_dt_d}`
      );
      masterHookForm.setValue("editRow.FLENNBOR_PTDEPT", ""); //保管部門
      masterHookForm.setValue("editRow.FLENNBOR_TNO", ""); //對象名稱
      masterHookForm.setValue("editRow.FLENNBOR_LENBOR", ""); //借出入別
      masterHookForm.setValue("editRow.FLENNBOR_OVERDUE", ""); //逾期與否

      // 預設序號為空
      setFLENNBOR_SEQ([]);
    },
    detailInsertedEvent: () => {},
    detailInsertingEvent: () => {},
    deleted: () => {},
    deleting: () => {},
    editing: () => {},
  };

  const GET_FLENNBOR_SEQ1 = (data) => {
    if (!isEmpty(data.FLENNBOR_NO)) {
      let l_delta = newDeltaQuOther();
      l_delta.name = "GET_DL_SEQ";
      l_delta.oldRow["FUND"] = data.FLENNBOR_FUND;
      l_delta.oldRow["NO"] = data.FLENNBOR_NO;

      // 取得序號
      doQuOther(progNo, l_delta).then((result) => {
        setOpData((prevData) => {
          const newData = {
            ...prevData,
            DL_FLENNBOR_SEQ: result.DL_SEQ,
          };

          return newData;
        });
        //判斷下拉是否有資料
        if (
          opData.DL_FLENNBOR_SEQ != "" &&
          opData.DL_FLENNBOR_SEQ.filter(
            (item) => (item.KEY === data.DL_FLENNBOR_SEQ[0].KEY) == null
          )
        ) {
          masterHookForm.setValue(
            "editRow.FLENNBOR_SEQ",
            opData.DL_FLENNBOR_SEQ[0].KEY
          );
        }
      });
    }
  };

  /**
   * 新增時，根據輸入的資產編號，透過quOther設定序號以及資產類別
   */
  const GET_FLENNBOR_SEQ = () => {
    if (!isEmpty(editRow.FLENNBOR_NO)) {
      let l_delta = newDeltaQuOther();
      l_delta.name = "GET_DL_SEQ";
      l_delta.oldRow["FUND"] = editRow.FLENNBOR_FUND;
      l_delta.oldRow["NO"] = editRow.FLENNBOR_NO;

      // 取得序號
      doQuOther(progNo, l_delta).then((result) => {
        setOpData((prevData) => {
          const newData = {
            ...prevData,
            DL_FLENNBOR_SEQ: result.DL_SEQ,
          };

          return newData;
        });

        masterHookForm.setValue("editRow.FLENNBOR_SEQ", ""); //序號
        masterHookForm.setValue("editRow.FLENNBOR_KIND", ""); //資產類別
        masterHookForm.setValue("editRow.FLENNBOR_NA", ""); //品名
        masterHookForm.setValue("editRow.FLENNBOR_UNIT", ""); //資產單位
        masterHookForm.setValue("editRow.FLENNBOR_SPECS", ""); //規格

        //判斷下拉是否有資料
        if (
          opData.DL_FLENNBOR_SEQ != "" &&
          opData.DL_FLENNBOR_SEQ.filter(
            (item) => (item.KEY === editRow.DL_FLENNBOR_SEQ[0].KEY) == null
          )
        ) {
          //masterHookForm.setValue("editRow.FLENNBOR_SEQ",opData.DL_FLENNBOR_SEQ[0].KEY);
        }
      });
    }
  };

  // 取得資產明細
  const GET_DETAIL = () => {
    if (!isEmpty(editRow.FLENNBOR_SEQ)) {
      let l_delta = newDeltaQuOther();
      l_delta.name = "GET_DETAIL";
      l_delta.oldRow["FUND"] = editRow.FLENNBOR_FUND;
      l_delta.oldRow["NO"] = editRow.FLENNBOR_NO;
      l_delta.oldRow["SEQ"] = editRow.FLENNBOR_SEQ;

      // 取得財產類別、資產名稱、型號規格
      doQuOther(progNo, l_delta).then((result) => {
        if (result.MSG == "") {
          masterHookForm.setValue("editRow.FLENNBOR_KIND", result.KIND);
          masterHookForm.setValue("editRow.FLENNBOR_NA", result.NA);
          masterHookForm.setValue("editRow.FLENNBOR_SPECS", result.SPECS);
          masterHookForm.setValue("editRow.FLENNBOR_UNIT", result.UNIT);
        } else {
          swal.fire(result.MSG, "", "error");
        }
      });
    }
  };
  //點擊grid帶入編輯頁面時刷新下拉選單
  const GET_DL_FLENNBOR_PTDEPT1 = function (data) {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DL_FLENNBOR_PTDEPT";
    l_delta.oldRow["FUND"] = data.FLENNBOR_FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_FLENNBOR_PTDEPT: result.DL_FLENNBOR_PTDEPT,
        };

        return newData;
      });
      //判斷下拉是否有資料
      if (
        opData.DL_FLENNBOR_PTDEPT != "" &&
        opData.DL_FLENNBOR_PTDEPT.filter(
          (item) => (item.KEY === data.DL_FLENNBOR_PTDEPT[0].KEY) == null
        )
      ) {
        masterHookForm.setValue(
          "editRow.FLENNBOR_PTDEPT",
          opData.DL_FLENNBOR_PTDEPT[0].KEY
        );
      }
    });
  };

  //取得保管部門 單位→保管部門下拉(編輯)
  const GET_DL_FLENNBOR_PTDEPT = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DL_FLENNBOR_PTDEPT";
    l_delta.oldRow["FUND"] = editRow.FLENNBOR_FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_FLENNBOR_PTDEPT: result.DL_FLENNBOR_PTDEPT,
        };

        return newData;
      });

      //判斷下拉是否有資料
      if (
        opData.DL_FLENNBOR_PTDEPT != "" &&
        opData.DL_FLENNBOR_PTDEPT != null
      ) {
        masterHookForm.setValue(
          "editRow.FLENNBOR_PTDEPT",
          opData.DL_FLENNBOR_PTDEPT[0].KEY
        );
      }
    });
  };

  //點擊grid帶入編輯頁面時刷新下拉選單
  const GET_DL_FLENNBOR_KIND1 = function (data) {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DL_FLENNBOR_KIND";
    l_delta.oldRow["FUND"] = data.FLENNBOR_FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_FLENNBOR_KIND: result.DL_FLENNBOR_KIND,
        };

        return newData;
      });
      //判斷下拉是否有資料
      if (
        opData.DL_FLENNBOR_KIND != "" &&
        opData.DL_FLENNBOR_KIND.filter(
          (item) => (item.KEY === data.DL_FLENNBOR_KIND[0].KEY) == null
        )
      ) {
        masterHookForm.setValue(
          "editRow.FLENNBOR_KIND",
          opData.DL_FLENNBOR_KIND[0].KEY
        );
      }
    });
  };

  //取得資產類別 單位→資產類別下拉(編輯)
  const GET_DL_FLENNBOR_KIND = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DL_FLENNBOR_KIND";
    l_delta.oldRow["FUND"] = editRow.FLENNBOR_FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_FLENNBOR_KIND: result.DL_FLENNBOR_KIND,
        };

        return newData;
      });
      //判斷下拉是否有資料
      if (opData.DL_FLENNBOR_KIND != "" && opData.DL_FLENNBOR_KIND != null) {
        masterHookForm.setValue(
          "editRow.FLENNBOR_KIND",
          opData.DL_FLENNBOR_KIND[0].KEY
        );
      }
    });
  };

  const GET_DL_FLENNBOR_NO = function () {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DL_FLENNBOR_NO";
    l_delta.oldRow["FUND"] = editRow.FLENNBOR_FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_FLENNBOR_NO: result.DL_FLENNBOR_NO,
        };

        return newData;
      });

      masterHookForm.setValue("editRow.FLENNBOR_NO", "");
      masterHookForm.setValue("editRow.FLENNBOR_SEQ", ""); //序號
      masterHookForm.setValue("editRow.FLENNBOR_KIND", ""); //資產類別
      masterHookForm.setValue("editRow.FLENNBOR_NA", ""); //品名
      masterHookForm.setValue("editRow.FLENNBOR_UNIT", ""); //資產單位
      masterHookForm.setValue("editRow.FLENNBOR_SPECS", ""); //規格

      //判斷下拉是否有資料
      if (opData.DL_FLENNBOR_NO != "" && opData.DL_FLENNBOR_NO != null) {
        //masterHookForm.setValue("editRow.FLENNBOR_NO",opData.DL_FLENNBOR_NO[0].KEY);
      }
    });
  };

  const GET_DL_FLENNBOR_NO1 = function (data) {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DL_FLENNBOR_NO";
    l_delta.oldRow["FUND"] = data.FLENNBOR_FUND;

    doQuOther(progNo, l_delta).then((result) => {
      setOpData((prevData) => {
        const newData = {
          ...prevData,
          DL_FLENNBOR_NO: result.DL_FLENNBOR_NO,
        };

        return newData;
      });
      //判斷下拉是否有資料
      if (
        opData.DL_FLENNBOR_NO != "" &&
        opData.DL_FLENNBOR_NO.filter(
          (item) => (item.KEY === data.DL_FLENNBOR_NO[0].KEY) == null
        )
      ) {
        masterHookForm.setValue(
          "editRow.FLENNBOR_NO",
          opData.DL_FLENNBOR_NO[0].KEY
        );
      }
    });
  };
  return (
    <>
      <MLayout
        title={`資產借出入作業(IFAL050F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        events={events}
        columnDefs={columnDefs}
        selection={selection}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        setOpData={setOpData}
        setStatus={setStatus}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        {/* 顯示的Search Panel 會渲染在查詢頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={FLENNBOR_FUND_NM}
                setValue={setFLENNBOR_FUND_NM}
                type="text"
                placeholder="單位"
                disabled={true}
              />
            </div>
          </div>
          <div className="grid grid-cols-12 mb-1">
            {/** =======================借出入日期======================= */}
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
              <label className="control-label">借出入日期</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={FLENNBOR_DATE_S}
                setValue={setFLENNBOR_DATE_S}
                type="text"
                placeholder=""
                disabled={true}
              />
            </div>
            <div
              className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1 control-title"
              style={{ textAlign: "center" }}
            >
              <label className="control-label">~</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={FLENNBOR_DATE_E}
                setValue={setFLENNBOR_DATE_E}
                type="text"
                placeholder=""
                disabled={true}
              />
            </div>
          </div>
          {/** =======================資產編號======================= */}
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
              <label className="control-label">資產編號</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={FLENNBOR_NO_S}
                setValue={setFLENNBOR_NO_S}
                type="text"
                placeholder=""
                disabled={true}
              />
            </div>
            <div
              className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1 control-title"
              style={{ textAlign: "center" }}
            >
              <label className="control-label">~</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <Input
                value={FLENNBOR_NO_E}
                setValue={setFLENNBOR_NO_E}
                type="text"
                placeholder=""
                disabled={true}
              />
            </div>
          </div>
        </MLayout.panelGridMaster>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_DATE"
              rules={{
                required: { value: true, message: "【借出入日期】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      借出入日期
                    </label>
                  </div>
                  <div className="col-span-2">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_FUND"
              rules={{
                required: { value: true, message: "【單位】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label required-label`}>
                      單位
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FLENNBOR_FUND}
                      onChange={() => {
                        GET_DL_FLENNBOR_PTDEPT(),
                          GET_DL_FLENNBOR_KIND(),
                          GET_DL_FLENNBOR_NO();
                      }}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_NO"
              rules={{
                required: { value: true, message: "【資產編號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      資產編號
                    </label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_FLENNBOR_SEQ()}
                      data={opData.DL_FLENNBOR_NO}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_SEQ"
              rules={{
                required: { value: true, message: "【序號】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">序號</label>
                  </div>
                  <div className="col-span-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_DETAIL()}
                      data={opData.DL_FLENNBOR_SEQ}
                      disabled={status == KsiEnum.status.edit}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_KIND"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label">資產類別</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FLENNBOR_KIND}
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_NA"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">品名</label>
                  </div>
                  <div className="col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_UNIT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-1 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">資產單位</label>
                  </div>
                  <div className="col-span-2">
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
          </div>

          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_SPECS"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">規格</label>
                  </div>
                  <div className="col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      disabled={true}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_PTDEPT"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">保管部門</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_FLENNBOR_PTDEPT}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_LENBOR"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">借出入別</label>
                  </div>
                  <div className="col-span-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={DL_FLENNBOR_LENBOR}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_TNO"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">對象名稱</label>
                  </div>
                  <div className="col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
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
              name="editRow.FLENNBOR_RDATE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">預定歸還日</label>
                  </div>
                  <div className="col-span-2">
                    <DatePicker value={value ?? ""} setValue={onChange} />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.FLENNBOR_OVERDUE"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">逾期與否</label>
                  </div>
                  <div className="col-span-1">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={DL_FLENNBOR_OVERDUE}
                    />
                  </div>
                </>
              )}
            />
          </div>
        </MLayout.panelMaster>

        {/* 查詢的Search Panel panelSearch */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.FLENNBOR_FUND"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3 control-title pr-4">
                    <label className={`control-label`}>單位</label>
                  </div>
                  <div className="col-span-1 sm:col-span-1 md:col-span-6 lg:col-span-6 xl:col-span-7">
                    <DropDown
                      value={value}
                      setValue={(newValue) => {
                        // 原始的 onChange 邏輯
                        onChange(newValue);
                      }}
                      clearable={true}
                      data={opData.QL_FLENNBOR_FUND}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="searchData.FLENNBOR_DATE_S"
                render={({ field: { onChange, value } }) => {
                  return (
                    <>
                      <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                        <label className={`control-label`}>借出入日期</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="text"
                          disabled={status == KsiEnum.status.edit}
                          clearable
                          maxLength={5}
                        />
                      </div>
                    </>
                  );
                }}
              />
              <Controller
                control={searchHookForm.control}
                name="searchData.FLENNBOR_DATE_E"
                render={({ field: { onChange, value } }) => {
                  return (
                    <>
                      <div
                        className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1 control-title"
                        style={{ textAlign: "center" }}
                      >
                        <label className="control-label">~</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="text"
                          disabled={status == KsiEnum.status.edit}
                          clearable
                          maxLength={5}
                        />
                      </div>
                    </>
                  );
                }}
              />
            </div>
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="searchData.FLENNBOR_NO_S"
                render={({ field: { onChange, value } }) => {
                  return (
                    <>
                      <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                        <label className={`control-label`}>資產編號</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="text"
                          disabled={status == KsiEnum.status.edit}
                          clearable
                        />
                      </div>
                    </>
                  );
                }}
              />
              <Controller
                control={searchHookForm.control}
                name="searchData.FLENNBOR_NO_E"
                render={({ field: { onChange, value } }) => {
                  return (
                    <>
                      <div
                        className="col-span-2 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1 control-title"
                        style={{ textAlign: "center" }}
                      >
                        <label className="control-label">~</label>
                      </div>
                      <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                        <Input
                          value={value ?? ""}
                          setValue={onChange}
                          type="text"
                          disabled={status == KsiEnum.status.edit}
                          clearable
                        />
                      </div>
                    </>
                  );
                }}
              />
            </div>
          </div>
        </MLayout.panelSearch>
      </MLayout>
    </>
  );
};

export default Index;
