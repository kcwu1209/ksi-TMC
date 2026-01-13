/**
 * 程式名稱：7.1.8 資產明細查詢作業
 * 系統代號：IFAL010Q
 * 作    者：張俊寓
 * 日    期：2024/12/24
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useEffect, useContext } from "react";
import MLayout from "../../Layout/M_Layout";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import DropDown from "../../Component/DropDown"; //下拉元件使用
import { doQuOther, doRefreshOpData } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import { DatePicker } from "../../Component/Calendar";

const Index = () => {
  const progNo = "IFAL010Q";
  const columnDefs = [
    {
      field: "FASM_AST_YYYYMM",
      width: "5rem",
      header: "會計年月",
    },
    {
      field: "FASM_AST_NO",
      width: "5rem",
      header: "資產編號",
    },
    {
      field: "FASM_AST_SEQ",
      width: "3rem",
      header: "序號",
    },
    {
      field: "FASM_A_ACNTNO",
      width: "7rem",
      header: "會計科目",
    },
    {
      field: "FASM_GET_DATE",
      width: "6rem",
      header: "取得日期",
    },
    {
      field: "FASM_AST_KIND1",
      width: "7rem",
      header: "財產類別",
    },
    {
      field: "FASM_AST_NA",
      width: "12rem",
      header: "資產名稱",
    },
    {
      field: "FASM_USE_DPDNO",
      width: "8rem",
      header: "使用部門",
    },
    {
      field: "FASM_AST_STATUS",
      width: "4rem",
      header: "狀態",
    },
    {
      field: "FASM_GET_AMT",
      width: "6rem",
      header: "取得原價",
    },
    {
      field: "FASM_IMPV_AMT",
      width: "6rem",
      header: "改良或修理",
    },
    {
      field: "FASM_REMAIN_VALUE",
      width: "6rem",
      header: "殘值",
    },
    {
      field: "FASM_THIS_DEP_AMT",
      width: "10rem",
      header: "本期折舊數",
    },
    {
      field: "FASM_TOT_DEP_AMT",
      width: "10rem",
      header: "累計折舊數",
    },
    {
      field: "FASM_THIS_RE_AMT",
      width: "6rem",
      header: "本期重估增值",
    },
    {
      field: "FASM_TOT_RE_AMT",
      width: "6rem",
      header: "累計重估增值",
    },
    {
      field: "FASM_REM1",
      width: "15rem",
      header: "備註",
    },
  ];
  const btnTypes = [11];
  const masterHookForm = useForm();
  const searchHookForm = useForm();

  const [opData, setOpData] = useState([]);
  const [status, setStatus] = useState(KsiEnum.status.browse);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});
  const [sumData, setSumData] = useState({});
  const editRow = masterHookForm.getValues("editRow");
  const searchData = searchHookForm.getValues("searchData");

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      getSumData();
    },
    expXLSing: () => {},
    expXlsedEvent: () => {},
    expXLSingError: () => {},
    printing: () => {},
    printed: () => {},
    printingError: () => {},
    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: (a_arg) => {},
    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {
      // 呼叫API取得查詢主頁表格資料
      getSumData();
    },

    posting: (a_arg) => {},
    posted: (a_arg) => {},
    posted_error: (a_arg) => {},
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {},
    //禁用雙點擊事件
    editing: (a_arg) => {
      a_arg.cancel = true;
    },
    /**
     * 捲動事件 scrolled
     * @param {Array} a_arg
     */
    scrolled: (a_arg) => {},
    deleting: (a_arg) => {},
    deleted: (a_arg) => {},
    copying: (a_arg) => {},
    copyed: (a_arg) => {},
  };

  const getSumData = () => {
    try {
      let l_delta = newDeltaQuOther();
      l_delta.name = "GET_DATA";
      l_delta.oldRow = {
        YYYMM: searchData.YYYMM,
        CODE: searchData.CODE,
        KIND: searchData.KIND,
        DATE_S: searchData.DATE_S,
        DATE_E: searchData.DATE_E,
        NO: searchData.NO,
        STATE: searchData.STATE,
      };
      doQuOther(progNo, l_delta).then((res) => {
        setSumData(res);
      });
    } catch (error) {
      console.error("初始取得總和資料錯誤: ", error);
    }
  };

  return (
    <>
      <MLayout
        title={`7.1.8 資產明細查詢作業(IFAL010Q)`}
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
      >
        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MLayout.panelGridMaster>
          <div className="overflow-x-auto">
            <table className="table-auto border-collapse w-full text-sm text-center">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-4 py-2">取得金額</th>
                  <th className="px-4 py-2">改良擴充</th>
                  <th className="px-4 py-2">累積折舊</th>
                  <th className="px-4 py-2">本期重估增值</th>
                  <th className="px-4 py-2">累積重估增值</th>
                  <th className="px-4 py-2">殘值</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-4 py-2">{sumData?.GETAMT ?? "0"}</td>
                  <td className="px-4 py-2">{sumData?.FIXAMT ?? "0"}</td>
                  <td className="px-4 py-2">{sumData?.LACCDEP ?? "0"}</td>
                  <td className="px-4 py-2">{sumData?.AMT ?? "0"}</td>
                  <td className="px-4 py-2">{sumData?.ACCDEP ?? "0"}</td>
                  <td className="px-4 py-2">{sumData?.UNDISC ?? "0"}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </MLayout.panelGridMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[600px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.YYYMM"
              rules={{
                required: {
                  value: true,
                  message: "【會計年月】不可空白!",
                },
              }}
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label required-label">
                      會計年月
                    </label>
                  </div>
                  <div className="col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      dateType={"yearmonth"}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.CODE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">會計科目</label>
                  </div>
                  <div className="col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.QL_CODE ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.KIND"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">財產類別</label>
                  </div>
                  <div className="col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.QL_KIND ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <div className="grid grid-cols-12 mb-1">
              <div className="col-span-4 control-title">
                <label className="control-label">取得時間</label>
              </div>
              <div className="col-span-6 grid grid-cols-12">
                <Controller
                  control={searchHookForm.control}
                  name="searchData.DATE_S"
                  render={({ field: { onChange, value } }) => (
                    <>
                      <div className="col-span-5">
                        <DatePicker
                          value={value ?? ""}
                          setValue={onChange}
                          placeholder="取得時間(起)"
                        />
                      </div>
                    </>
                  )}
                />
                <Controller
                  control={searchHookForm.control}
                  name="searchData.DATE_E"
                  render={({ field: { onChange, value } }) => (
                    <>
                      <div className="col-span-2 flex justify-center control-title">
                        <label className="control-label">~</label>
                      </div>
                      <div className="col-span-5">
                        <DatePicker
                          value={value ?? ""}
                          setValue={onChange}
                          placeholder="取得時間(迄)"
                        />
                      </div>
                    </>
                  )}
                />
              </div>
            </div>
            <Controller
              control={searchHookForm.control}
              name="searchData.NO"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">資產編號</label>
                  </div>
                  <div className="col-span-6">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.QL_NO ?? []}
                    />
                  </div>
                </div>
              )}
            />
            <Controller
              control={searchHookForm.control}
              name="searchData.STATE"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 control-title">
                    <label className="control-label">狀態</label>
                  </div>
                  <div className="col-span-3">
                    <DropDown
                      value={value ?? ""}
                      setValue={onChange}
                      data={opData?.QL_STATE ?? []}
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
