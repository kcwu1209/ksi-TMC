/**
 * 程式名稱：發票號碼維護作業(使用程式:FNH0060F)
 * 系統代號：FNJ0100F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState, useContext } from "react";
import MLayout from "../../Layout/M_Layout";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { nvl } from "../../Common/Function";
import { QuModalContext } from "../../Component/QuModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { isEmpty } from "../../Common/Function";
import Input from "../../Component/Input";
import DropDown from "../../Component/DropDown";

const Index = () => {
  const progNo = "FNJ0100F";
  const { isMultiSelect, setShow } = useContext(QuModalContext) || {};
  //const { setShow } = useContext(QuModalContext) || {};

  const columnDefs = [
    {
      field: "HVC_YEAR",
      width: "90px",
      header: "年度",
      selectable: isMultiSelect,
    },
    {
      field: "HRV_RKND_C",
      width: "120px",
      header: "發票樣式",
    },
    {
      field: "HVC_USEMM_C",
      width: "200px",
      header: "期別",
    },
    {
      field: "HVC_STATUS_C",
      width: "200px",
      header: "使用狀態",
    },
  ];

  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；12：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 11];

  //(必要)  4. panelMaster hookform 傳入QLayout元件
  const masterHookForm = useForm();
  const searchHookForm = useForm();
  const searchData = searchHookForm.watch("searchData");
  //const searchHookForm = useForm();
  //const searchData = masterHookForm.watch("searchData", {});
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

  const GetUseMMKey = (month) => {
    // 模擬一個月的鍵值對映
    const monthKeys = [
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
      "11",
      "12",
    ];
    return monthKeys[month - 1] || "";
  }; // 假設這是 GetUseMMKey 函數的實現
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: () => {
      const now = new Date();
      const year = now.getFullYear() - 1911;
      //const month = now.getMonth() + 1;
      searchHookForm.setValue("searchData.HVC_YEAR", year); //預設值
      searchHookForm.setValue("searchData.HRV_RKND", "1"); //預設值
      //searchHookForm.setValue("searchData.HVC_USEMM", " "); //預設值
    },

    /**
     * 按查詢按鈕事件 searching
     * @param {Array} a_arg
     */
    searching: (a_arg) => {
      let strErrMsg = "";
      if (isEmpty(searchHookForm.getValues("searchData.HVC_YEAR"))) {
        const now = new Date();
        const year = now.getFullYear() - 1911;

        parseInt(searchHookForm.setValue("searchData.HVC_YEAR", year));
      }
      if (strErrMsg != "") {
        a_arg.message = strErrMsg;
        a_arg.cancel = true;
      }
    },

    /**
     * 查詢後事件 searched
     * @param {Array} a_arg
     */
    searched: (a_arg) => {},

    searched_error: () => {},
    quModalInited: (a_arg) => {
      const now = new Date();
      const year = now.getFullYear() - 1911;
      const month = now.getMonth() + 1;
      searchHookForm.setValue("searchData.HVC_YEAR", year); //預設值
      searchHookForm.setValue("searchData.HRV_RKND", "1"); //預設值
      // searchHookForm.setValue("searchData.HVC_USEMM", GetUseMMKey(month)); //預設值
      events.doSearch();
    },
    editing: (a_arg) => {
      //a_arg.cancel = true;//會鎖不能edit
    },
    //  /**
    //  * 按存檔按鈕事件 posting
    //  * @param {Array} a_arg
    //  */
    //  posting: (a_arg) => {
    //   //let strErrMsg = "";
    //   //if (isEmpty(masterHookForm.getValues("editRow.HRV_CHKFG"))) {
    //   //  a_arg.message = "作廢原因必須選擇！ ";
    //   // a_arg.cancel = true;
    //   // }
    //   if (masterHookForm.getValues("editRow.HRV_STEP") == "23") {
    //     masterHookForm.editRow.HRV_STEP = "24";
    //   }
    //   if (masterHookForm.getValues("editRow.HRV_STEP") == "14") {
    //     masterHookForm.editRow.HRV_STEP = "15";
    //   }
    // },
  };

  return (
    <>
      <MLayout
        title={`發票號碼維護作業`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        searchHookForm={searchHookForm}
        events={events}
        setOpData={setOpData}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        <MLayout.rightNavBtn>
          <div
            className={
              "col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title pr-1"
            }
          >
            <button
              className={"web-btn btn-main"}
              onClick={() => setShow(false)}
            >
              <FontAwesomeIcon icon={faXmark} />
              <span>離開</span>
            </button>
          </div>
        </MLayout.rightNavBtn>

        <MLayout.panelMaster>
          <div className="w-[200px] md:w-[550px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="editRow.HVC_YEAR"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-6 sm:col-span-6 md:col-span-3 lg:col-span-3 xl:col-span-3 control-title pr-4 text-nowrap">
                      <label className="control-label">年度</label>
                    </div>
                    <div className="col-span-12 sm:col-span-12 md:col-span-4 lg:col-span-3 xl:col-span-3">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        maxLength={30}
                      />
                    </div>
                  </>
                )}
              />

              {/* </div>
          <div className="grid grid-cols-12 mb-1"> */}
              <Controller
                control={searchHookForm.control}
                name="editRow.HVC_USEMM"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-6 sm:col-span-6 md:col-span-3 lg:col-span-3 xl:col-span-3 control-title pr-4 text-nowrap">
                      <label className="control-label">期別</label>
                    </div>
                    <div className="col-span-12 sm:col-span-12 md:col-span-4 lg:col-span-3 xl:col-span-3">
                      <DropDown
                        value={value ?? ""}
                        setValue={onChange}
                        data={[
                          { KEY: " ", DESC: "請選擇一項" },
                          { KEY: "0102", DESC: "01-02月" },
                          { KEY: "0304", DESC: "03-04月" },
                          { KEY: "0506", DESC: "05-06月" },
                          { KEY: "0708", DESC: "07-08月" },
                          { KEY: "0910", DESC: "09-10月" },
                          { KEY: "1112", DESC: "11-12月" },
                        ]}
                      />
                    </div>
                  </>
                )}
              />
            </div>
          </div>
          <div className="w-[250px] md:w-[1000px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="editRow.HRV_RKNDD"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-6 sm:col-span-6 md:col-span-3 lg:col-span-3 xl:col-span-3 control-title pr-4 text-nowrap">
                      <label className="control-label">發票樣式</label>
                    </div>
                    <div className="col-span-12 sm:col-span-12 md:col-span-4 lg:col-span-3 xl:col-span-3">
                      <DropDown
                        value={value ?? ""}
                        setValue={onChange}
                        data={[
                          { KEY: "", DESC: "請選擇一項" },
                          { KEY: "1", DESC: "1.二聯發票" },
                          { KEY: "3", DESC: "3.三聯發票" },
                        ]}
                      />
                    </div>
                  </>
                )}
              />
            </div>
          </div>
          <div className="w-[250px] md:w-[1000px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="editRow.HVC_IVBNO"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-6 sm:col-span-6 md:col-span-3 lg:col-span-3 xl:col-span-3 control-title pr-4 text-nowrap">
                      <label className="control-label">發票起始號碼</label>
                    </div>
                    <div className="col-span-12 sm:col-span-12 md:col-span-4 lg:col-span-3 xl:col-span-3">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        //maxLength={}
                        // placeholder="發票結束號碼"
                        //disabled={true}
                      />
                    </div>
                  </>
                )}
              />
            </div>
          </div>
          <div className="w-[250px] md:w-[1000px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="editRow.HVC_IVEN"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-6 sm:col-span-6 md:col-span-3 lg:col-span-3 xl:col-span-3 control-title pr-4 text-nowrap">
                      <label className="control-label">發票結束號碼</label>
                    </div>
                    <div className="col-span-12 sm:col-span-12 md:col-span-4 lg:col-span-3 xl:col-span-3">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        //maxLength={}
                        //placeholder="收款單編號"
                        //disabled={true}
                      />
                    </div>
                  </>
                )}
              />
            </div>
          </div>
        </MLayout.panelMaster>
        <MLayout.panelSearch>
          <div className="w-[200px] md:w-[550px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="searchData.HVC_YEAR"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-6 sm:col-span-6 md:col-span-3 lg:col-span-3 xl:col-span-3 control-title pr-4 text-nowrap">
                      <label className="control-label">年度</label>
                    </div>
                    <div className="col-span-12 sm:col-span-12 md:col-span-4 lg:col-span-3 xl:col-span-3">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                        maxLength={30}
                      />
                    </div>
                  </>
                )}
              />
            </div>
          </div>
          <div className="w-[250px] md:w-[550px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="searchData.HRV_RKND"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-6 sm:col-span-6 md:col-span-3 lg:col-span-3 xl:col-span-3 control-title pr-4 text-nowrap">
                      <label className="control-label">發票樣式</label>
                    </div>
                    <div className="col-span-12 sm:col-span-12 md:col-span-4 lg:col-span-3 xl:col-span-3">
                      <DropDown
                        value={value ?? ""}
                        setValue={onChange}
                        data={[
                          { KEY: "", DESC: "請選擇一項" },
                          { KEY: "1", DESC: "1.二聯發票" },
                          { KEY: "3", DESC: "3.三聯發票" },
                        ]}
                      />
                    </div>
                  </>
                )}
              />
            </div>
          </div>
          <div className="w-[250px] md:w-[550px]">
            <div className="grid grid-cols-12 mb-1">
              <Controller
                control={searchHookForm.control}
                name="searchData.HVC_USEMM"
                render={({ field: { onChange, value } }) => (
                  <>
                    <div className="col-span-6 sm:col-span-6 md:col-span-3 lg:col-span-3 xl:col-span-3 control-title pr-4 text-nowrap">
                      <label className="control-label">期別</label>
                    </div>
                    <div className="col-span-12 sm:col-span-12 md:col-span-4 lg:col-span-3 xl:col-span-3">
                      <DropDown
                        value={value ?? ""}
                        setValue={onChange}
                        data={[
                          { KEY: "", DESC: "請選擇一項" },
                          { KEY: "0102", DESC: "01-02月" },
                          { KEY: "0304", DESC: "03-04月" },
                          { KEY: "0506", DESC: "05-06月" },
                          { KEY: "0708", DESC: "07-08月" },
                          { KEY: "0910", DESC: "09-10月" },
                          { KEY: "1112", DESC: "11-12月" },
                        ]}
                      />
                    </div>
                  </>
                )}
              />
            </div>
          </div>
        </MLayout.panelSearch>
      </MLayout>
    </>
  );
};

export default Index;
