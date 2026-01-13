/**
 * 程式名稱：9.1.1 共用代碼維護
 * 系統代號：IFAA010F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useEffect } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { doQuOther, doRefreshOpData } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown";
import { IsRequired, IsReadOnly } from "../../Common/Function";

const Index = () => {
  //「種類」下拉內容
  const items1 = [];
  items1.push({
    DESC: "1.片語",
    KEY: "1",
    icon: null,
  });
  items1.push({
    DESC: "2.銀行代號",
    KEY: "2",
    icon: null,
  });
  items1.push({
    DESC: "3.專戶代碼",
    KEY: "3",
    icon: null,
  });
  items1.push({
    DESC: "5.製票人",
    KEY: "5",
    icon: null,
  });
  items1.push({
    DESC: "8.工作單位代碼",
    KEY: "8",
    icon: null,
  });
  items1.push({
    DESC: "A.特殊控管項目",
    KEY: "A",
    icon: null,
  });
  items1.push({
    DESC: "B.收入傳票拷貝設定",
    KEY: "B",
    icon: null,
  });
  items1.push({
    DESC: "C.支出傳票拷貝設定",
    KEY: "C",
    icon: null,
  });
  items1.push({
    DESC: "D.分錄轉帳傳票拷貝設定",
    KEY: "D",
    icon: null,
  });
  items1.push({
    DESC: "E.現金轉帳傳票拷貝設定",
    KEY: "E",
    icon: null,
  });
  items1.push({
    DESC: "F01.(財產管理)",
    KEY: "F01",
    icon: null,
  });
  items1.push({
    DESC: "F02.存放地點(財產管理)",
    KEY: "F02",
    icon: null,
  });
  items1.push({
    DESC: "F03.使用狀態(財產管理)",
    KEY: "F03",
    icon: null,
  });
  items1.push({
    DESC: "F04.取得原因(財產管理)",
    KEY: "F04",
    icon: null,
  });
  items1.push({
    DESC: "F05.減少原因(財產管理)",
    KEY: "F05",
    icon: null,
  });
  items1.push({
    DESC: "F06.調整類別(財產管理)",
    KEY: "F06",
    icon: null,
  });
  items1.push({
    DESC: "R.報表核章欄位設定",
    KEY: "R",
    icon: null,
  });
  items1.push({
    DESC: "X.任用別設定",
    KEY: "X",
    icon: null,
  });
  items1.push({
    DESC: "Y.聘用別設定",
    KEY: "Y",
    icon: null,
  });
  items1.push({
    DESC: "Z.員額種類設定",
    KEY: "Z",
    icon: null,
  });

  //(必要)  1. axios 會使用 (/api/api${progNo}/init)  程式代碼 傳入Mlayout元件
  const progNo = "IFAA010F";

  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs1 = [
    {
      field: "ANORMI_CODE",
      width: "100px",
      header: "項目代碼",
    },
    {
      field: "ANORMI_NAME",
      width: "350px",
      header: "項目名稱",
    },
  ];
  const columnDefs2 = [
    {
      field: "ANORMI_CODE",
      width: "100px",
      header: "項目代碼",
    },
    {
      field: "ANORMI_NAME",
      width: "350px",
      header: "項目名稱",
    },
    {
      field: "BANKNO",
      width: "300px",
      header: "銀行代號",
    },
  ];
  const [columnDefs, setColumnDefs] = useState([]);

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印 15
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11];
  //(必要)  4. panelMaster hookform 傳入Mlayout元件
  const masterHookForm = useForm();
  //(必要)  5. searchMaster hookform 傳入Mlayout元件
  const searchHookForm = useForm();

  // (選) 目前opData (object) 傳入MLayout setOpData props
  const [opData, setOpData] = useState([]);
  // (選) 目前ksi status (KsiEnum.status)   set方法必須傳入MLayout setStatus props
  const [status, setStatus] = useState(KsiEnum.status.browse);
  // (選) 目前tableRowData (目前這頁的grid陣列資料 不共享Mlayout裡的rowdata)  set方法必須傳入MLayout setRowData props
  const [rowData, setRowData] = useState([]);
  // (選) 目前選中的RowData (該筆資料object 不共享Mlayout裡的selection)  set方法必須傳入MLayout setSelection props
  const [selection, setSelection] = useState({});

  const searchData = searchHookForm.getValues("searchData");
  const [FUND, setFUND] = useState("");
  const [FUND_NM, setFUND_NM] = useState("");
  const [TYPE, setTYPE] = useState("");
  const [TYPE_NM, setTYPE_NM] = useState("");
  const [showDiv, setShowDiv] = useState(false);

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

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //查詢條件顯示
      setFUND(a_arg.searchData.ANORMI_CMP);
      //更新顯示年度基金別
      setFUND_NM(
        a_arg.opData.QL_ANORMI_CMP.filter(
          (item) => item.KEY === a_arg.searchData.ANORMI_CMP
        )[0].DESC
      );
      //查詢條件顯示
      setTYPE(a_arg.searchData.ANORMI_TYPE);
      //更新顯示報表種類
      setTYPE_NM(
        items1.filter((item) => item.KEY === a_arg.searchData.ANORMI_TYPE)[0]
          .DESC
      );
      //初始化表格
      setColumnDefs(columnDefs1);
      setShowDiv(false);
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
    searched: (a_arg) => {
      //查詢條件顯示
      setFUND(searchData.ANORMI_CMP);
      //更新顯示年度基金別
      setFUND_NM(
        opData.QL_ANORMI_CMP.filter(
          (item) => item.KEY === searchData.ANORMI_CMP
        )[0].DESC
      );
      //查詢條件顯示
      setTYPE(searchData.ANORMI_TYPE);
      //更新顯示報表種類
      setTYPE_NM(
        items1.filter((item) => item.KEY === searchData.ANORMI_TYPE)[0].DESC
      );
      //代碼類別為3 且 基金別 != 000 時顯示銀行代碼
      if (searchData.ANORMI_TYPE == "3" && searchData.ANORMI_CMP != "000") {
        setColumnDefs(columnDefs2);
        setShowDiv(true);
      } else {
        setColumnDefs(columnDefs1);
        setShowDiv(false);
      }
      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
    },
    doRefreshOpDataed: () => {},
    searched_error: () => {},
    inserted: () => {
      masterHookForm.setValue("editRow.ANORMI_CMP", searchData.N_FUND);
      masterHookForm.setValue("editRow.YEAR", searchData.N_YEAR);
    },
    posting: () => {},
    posted: () => {},
    posted_error: () => {},
    deleting: () => {},
    deleted: () => {},
    copying: () => {},
    copyed: () => {},
  };
  return (
    <>
      <MLayout
        title={`2.23 共用代碼維護(IFAA010F)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        events={events}
        setOpData={setOpData}
        setStatus={setStatus}
        setRowData={setRowData}
        setSelection={setSelection}
        setMasterClassOut={setMasterClassOut}
      >
        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-3">
              <Input
                value={FUND_NM}
                setValue={setFUND_NM}
                type="text"
                placeholder="單位"
                disabled={true}
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">代碼類別</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={TYPE_NM}
                setValue={setTYPE_NM}
                type="text"
                placeholder="代碼類別"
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
              name="editRow.ANORMI_CMP"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className={`control-label required-label`}>
                      單位
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.DL_ANORMI_CMP}
                      disabled={IsReadOnly(
                        "ANORMI_CMP",
                        MasterClassOut,
                        status
                      )}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ANORMI_TYPE"
              rules={{
                required: {
                  value: IsRequired("ANORMI_TYPE", MasterClassOut, status),
                  message: "【代碼類別】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      代碼類別
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={items1}
                      placeholder="代碼類別"
                      disabled={IsReadOnly(
                        "ANORMI_TYPE",
                        MasterClassOut,
                        status
                      )}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ANORMI_CODE"
              rules={{
                required: {
                  value: IsRequired("ANORMI_CODE", MasterClassOut, status),
                  message: "【項目代碼】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      項目代碼
                    </label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      placeholder="項目代碼"
                      disabled={IsReadOnly(
                        "ANORMI_CODE",
                        MasterClassOut,
                        status
                      )}
                      maxLength={20}
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.ANORMI_NAME"
              rules={{
                required: {
                  value: IsRequired("ANORMI_NAME", MasterClassOut, status),
                  message: "【項目名稱】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <label className="control-label">項目名稱</label>
                  </div>
                  <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-4">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      placeholder="項目名稱"
                      maxLength={400}
                    />
                  </div>
                </>
              )}
            />
          </div>
          {showDiv && (
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={masterHookForm.control}
                name="editRow.ANORMI_BANKNO"
                rules={{
                  required: {
                    value: IsRequired("ANORMI_BANKNO", MasterClassOut, status),
                    message: "【銀行代號】不可空白!",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <>
                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                      <ErrorIcon error={error} />
                      <label className="control-label">銀行代號</label>
                    </div>
                    <div className=" col-span-3 sm:col-span-3 md:col-span-3 lg:col-span-4 xl:col-span-3">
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
          )}
        </MLayout.panelMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className="w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.ANORMI_CMP"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label`}>單位</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-8">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={opData.QL_ANORMI_CMP}
                    />
                  </div>
                </div>
              )}
            />
          </div>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.ANORMI_TYPE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className=" col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-3 control-title pr-4">
                    <label className={`control-label`}>代碼類別</label>
                  </div>
                  <div className=" col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-8">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      data={items1}
                      placeholder="代碼類別"
                    />
                  </div>
                </div>
              )}
            />
          </div>
        </MLayout.panelSearch>
      </MLayout>
    </>
  );
};

export default Index;
