/**
 * 程式名稱：9.1.16 廠商資料維護
 * 系統代號：IFAA160F
 * 作    者：
 * 日    期：
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import MLayout from "../../Layout/M_Layout";
import swal from "../../Common/SweetAlert";
import Input from "../../Component/Input";
import { useForm, Controller } from "react-hook-form";
import { ErrorIcon } from "../../Component/UtilityComponent";
import { COMMONREQUEST, doQuOther, doRefreshOpData } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import { KsiEnum } from "../../Common/Config";
import DropDown from "../../Component/DropDown"; //下拉元件使用
import { isEmpty, nvl } from "../../Common/Function";
import { PartialLayout } from "../../Layout/layout_component";
import { _doExpXLS } from "../../Layout/mylib";

//「領取方式」下拉內容
const items1 = [];
items1.push({
  DESC: "1.存帳",
  KEY: "1",
  icon: null,
});
items1.push({
  DESC: "2.自領",
  KEY: "2",
  icon: null,
});
items1.push({
  DESC: "3.轉領",
  KEY: "3",
  icon: null,
});
items1.push({
  DESC: "4.郵寄",
  KEY: "4",
  icon: null,
});
items1.push({
  DESC: "5.轉郵",
  KEY: "5",
  icon: null,
});
items1.push({
  DESC: "6.通匯",
  KEY: "6",
  icon: null,
});

const Index = () => {
  //說明
  // 1. api路徑設定目前在 "src/Common/Const.js  調整BASEURL "
  // 2. 編輯頁 及 搜尋頁 是使用 react hook form  (https://react-hook-form.com/)
  //    用原生原件可以不用Controller 這部分可以自行查詢 react hook form 的使用方法
  // 3. 要操作 編輯 或 查詢欄位 使用  react hook form =>
  //    取資料 => getValues("editRow") 可以取到整個物件  ,  設定資料 =>  setValue("searchData") or reset() 可以reset formstate (詳細請參考官方文件)
  // 4. btnTypes 因為之前定義在MVC index Action 所以目前先自己傳入 數字比照後端 NavBtn Enum
  // 5. 有些元件因配合 國興前端的操作 及 後端API 資料屬性 所以程式有做些微調整
  //(必要)  1. axios 會使用 (/api/api${progNo}/init)  程式代碼 傳入Mlayout元件
  const progNo = "IFAA160F";
  //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
  const columnDefs = [
    {
      field: "APAYR_CODE",
      width: "100px",
      header: "受款人代碼",
    },
    {
      field: "APAYR_NAME",
      width: "700px",
      header: "受款人名稱",
    },
  ];
  //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum
  //0：第一筆；1：上一筆；2：下一筆；3：最後一筆；4：返回；5：新增；6：複製；8：刪除；9：存檔；11：查詢；999：列印
  const btnTypes = [0, 1, 2, 3, 4, 5, 9, 8, 11, 12, 13, 15, 999];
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
  const editRow = masterHookForm.getValues("editRow");
  const searchData = searchHookForm.getValues("searchData");
  const [YEAR, setYEAR] = useState("");
  const [CMP, setCMP] = useState("");
  const [CMP_NM, setCMP_NM] = useState("");

  // (選) 廣播事件
  const events = {
    /**
     * 初始後事件 inited
     * @param {Array} a_arg
     */
    inited: (a_arg) => {
      //查詢條件顯示
      setYEAR(a_arg.searchData.YEAR);
      setCMP(a_arg.searchData.APAYR_CMP);
      //更新顯示年度單位
      setCMP_NM(
        a_arg.opData.QL_ACORE_CMP.filter(
          (item) => item.KEY === a_arg.searchData.APAYR_CMP
        )[0].DESC
      );
      masterHookForm.setValue(
        "editRow.APAYR_CMP",
        a_arg.opData.QL_ACORE_CMP.filter(
          (item) => item.KEY === a_arg.searchData.APAYR_CMP
        )[0].DESC
      );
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
      setYEAR(searchData.YEAR);
      setCMP(searchData.APAYR_CMP);
      //更新顯示年度單位
      setCMP_NM(
        opData.QL_ACORE_CMP.filter(
          (item) => item.KEY === searchData.APAYR_CMP
        )[0].DESC
      );
      masterHookForm.setValue(
        "editRow.APAYR_CMP",
        a_arg.opData.QL_ACORE_CMP.filter(
          (item) => item.KEY === a_arg.searchData.APAYR_CMP
        )[0].DESC
      );

      if (a_arg.masterData.length === 0) {
        swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
        return;
      }
    },
    /**
     * 新增後事件 inserted
     * @param {Array} a_arg
     */
    inserted: () => {
      masterHookForm.setValue("editRow.APAYR_CMP", opData.DL_ACORE_CMP[0].KEY);
      masterHookForm.setValue("editRow.APAYR_PAYWAY", "6"); //預設值

      //判斷查有資料就預設帶入第一筆
      if (opData.DL_USERBANK != null && opData.DL_USERBANK != "") {
        masterHookForm.setValue(
          "editRow.APAYR_USERBANK",
          opData.DL_USERBANK[0]["KEY"]
        );
      }
    },
    doRefreshOpDataed: () => {},
    searched_error: () => {},
    /**
     * 存檔前事件 posting
     * @param {Array} a_arg
     */
    posting: (a_arg) => {
      var MSG = "";
      if (
        (masterHookForm.getValues("editRow.APAYR_PAYWAY") == "1" ||
          masterHookForm.getValues("editRow.APAYR_PAYWAY") == "6") &&
        isEmpty(masterHookForm.getValues("editRow.APAYR_USERBANK"))
      ) {
        MSG = "當[領取方式]為1.存帳或6.通匯，[銀行代號]不可以空白<br>";
      }
      if (MSG != "") {
        swal.fire(MSG, "", "warning");
        a_arg.cancel = true;
        a_arg.isShowMessage = false;
        return;
      }
    },
    /**
     * 存檔後事件 posted
     * @param {Array} a_arg
     */
    posted: () => {
      CMP_GET_NO();
    },
    posted_error: () => {},
    deleting: () => {},
    deleted: () => {},
    copying: () => {},
    copyed: () => {},
    /**
     * 查詢畫面點擊進編輯畫面 edited
     * @param {Array} a_arg
     */
    edited: () => {},
  };

  //維護欄位 單位=>銀行代號連動
  const GET_DL_USERBANK = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_DL_USERBANK"; //指定那一個查詢
    l_delta.oldRow["APAYR_CMP"] =
      status == KsiEnum.status.browse
        ? searchData.APAYR_CMP
        : editRow.APAYR_CMP;
    doQuOther(progNo, l_delta).then((response) => {
      opData.DL_USERBANK = response.GET_DL_USERBANK;
      //判斷查有資料就預設帶入第一筆
      if (opData.DL_USERBANK != null && opData.DL_USERBANK != "") {
        editRow.APAYR_USERBANK = opData.DL_USERBANK[0]["KEY"];
      }
    });
  };

  //當受款人名稱失焦，自動帶入戶名欄位
  const BLUR_APAYR_NAME = () => {
    masterHookForm.setValue("editRow.APAYR_USERNA", editRow.APAYR_NAME);
  };

  //當領取方式改變,只要不是1&6,都要把帳號,戶名,銀行代號清空
  const CHG_APAYR_PAYWAY = () => {
    if (
      masterHookForm.getValues("editRow.APAYR_PAYWAY") != "1" &&
      masterHookForm.getValues("editRow.APAYR_PAYWAY") != "6"
    ) {
      masterHookForm.setValue("editRow.APAYR_ACCOUNT", "");
      masterHookForm.setValue("editRow.APAYR_USERNA", "");
      masterHookForm.setValue("editRow.APAYR_USERBANK", "");
    }
  };

  //列印欄位 起迄編號連動
  const CMP_GET_NO = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_NO"; //指定那一個查詢
    l_delta.oldRow["YEAR"] = searchData.YEAR;
    l_delta.oldRow["APAYR_CMP"] =
      status == KsiEnum.status.browse
        ? searchData.APAYR_CMP
        : editRow.APAYR_CMP;
    //單位不可為null
    if (searchData.APAYR_CMP != null) {
      doQuOther(progNo, l_delta).then((response) => {
        masterHookForm.setValue("searchData.SCODE", response["result"]);
        masterHookForm.setValue("searchData.ECODE", response["result2"]);
      });
    } else {
      masterHookForm.setValue("searchData.SCODE", "");
      masterHookForm.setValue("searchData.ECODE", "");
    }
  };

  //查詢欄位 年度單位連動
  const GET_QL_CMP = () => {
    let l_delta = newDeltaQuOther();
    l_delta.name = "GET_CMP";
    l_delta.oldRow["YEAR"] = searchData.YEAR;

    doQuOther(progNo, l_delta)
      .then((result) => {
        setOpData((prevData) => {
          const newData = {
            ...prevData,
            QL_ACORE_CMP: result.GET_CMP,
            DL_ACORE_CMP: result.GET_CMP,
          };

          return newData;
        });

        //判斷下拉是否有資料、原選取值是否還可選
        if (opData.QL_ACORE_CMP != "" && opData.QL_ACORE_CMP != null) {
          //預設帶入第一筆
          searchHookForm.setValue(
            "searchData.APAYR_CMP",
            opData.QL_ACORE_CMP[0].KEY
          );
        }
        if (opData.DL_ACORE_CMP != "" && opData.DL_ACORE_CMP != null) {
          //預設帶入第一筆
          masterHookForm.setValue(
            "editRow.APAYR_CMP",
            opData.DL_ACORE_CMP[0].KEY
          );
        }
      })
      .catch((error) => {
        console.log(error);
      });
  };

  return (
    <>
      <MLayout
        title={`2.15 廠商資料維護(IFAA160F)`}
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
        {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
        <MLayout.rightNavBtn>{<></>}</MLayout.rightNavBtn>

        {/* 查詢條件顯示區Panel 會渲染在編輯頁 */}
        <MLayout.panelGridMaster>
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1 control-title">
              <label className="control-label">年度</label>
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1">
              <DropDown
                value={YEAR}
                setValue={setYEAR}
                onChange={() => {}}
                data={opData.QL_YEAR ?? []}
                disabled
              />
            </div>
            <div className="col-span-2 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 control-title">
              <label className="control-label">單位</label>
            </div>
            <div className="col-span-6 sm:col-span-6 md:col-span-5 lg:col-span-4 xl:col-span-3">
              <Input
                value={CMP_NM}
                setValue={setCMP_NM}
                type="text"
                placeholder="單位"
                disabled={true}
              />
            </div>
          </div>
        </MLayout.panelGridMaster>

        {/* 編輯的Panel 會渲染在編輯頁 */}
        <MLayout.panelMaster>
          <Controller
            control={masterHookForm.control}
            name="editRow.APAYR_CMP"
            rules={{
              required: { value: true, message: "【單位】不可空白!" },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <ErrorIcon error={error} />
                  <label className="control-label required-label">單位</label>
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                  <DropDown
                    value={value}
                    setValue={onChange}
                    onChange={() => GET_DL_USERBANK()}
                    data={opData.DL_ACORE_CMP}
                  />
                </div>
              </div>
            )}
          />
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.APAYR_CODE"
              rules={{
                required: { value: true, message: "【受款人代碼】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label required-label">
                      受款人代碼
                    </label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      placeholder=""
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.APAYR_NAME"
              rules={{
                required: {
                  value: false,
                  message: "【受款人名稱】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className={`control-label`}>受款人名稱</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      onChange={() => BLUR_APAYR_NAME()}
                      type="text"
                      placeholder=""
                    />
                  </div>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.APAYR_TEL"
              rules={{
                required: {
                  value: false,
                  message: "【受款人電話】不可空白!",
                },
                maxLength: { value: 15, message: "超過15字" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">受款人電話</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      placeholder=""
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.APAYR_ADDR"
              rules={{
                required: {
                  value: false,
                  message: "【受款人地址】不可空白!",
                },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">受款人地址</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-6">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      placeholder=""
                    />
                  </div>
                </>
              )}
            />
          </div>
          <Controller
            control={masterHookForm.control}
            name="editRow.APAYR_PAYWAY"
            rules={{
              required: { value: false, message: "【領取方式】不可空白!" },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <ErrorIcon error={error} />
                  <label className="control-label">領取方式</label>
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                  <DropDown
                    value={value}
                    setValue={onChange}
                    data={items1}
                    onChange={() => CHG_APAYR_PAYWAY()}
                  />
                </div>
              </div>
            )}
          />
          <div className="grid grid-cols-12 mb-1">
            <Controller
              control={masterHookForm.control}
              name="editRow.APAYR_ACCOUNT"
              rules={{
                required: { value: false, message: "【帳號】不可空白!" },
                maxLength: { value: 15, message: "超過15字" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">帳號</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      placeholder=""
                    />
                  </div>
                </>
              )}
            />
            <Controller
              control={masterHookForm.control}
              name="editRow.APAYR_USERNA"
              rules={{
                required: { value: false, message: "【戶名】不可空白!" },
              }}
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                    <ErrorIcon error={error} />
                    <label className="control-label">戶名</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-3">
                    <Input
                      value={value ?? ""}
                      setValue={onChange}
                      type="text"
                      placeholder=""
                    />
                  </div>
                </>
              )}
            />
          </div>
          <Controller
            control={masterHookForm.control}
            name="editRow.APAYR_USERBANK"
            rules={{
              required: { value: false, message: "【銀行代號】不可空白!" },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-2 control-title">
                  <ErrorIcon error={error} />
                  <label className="control-label">銀行代號</label>
                </div>
                <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-5">
                  <DropDown
                    value={value}
                    setValue={onChange}
                    data={opData.DL_USERBANK}
                  />
                </div>
              </div>
            )}
          />
        </MLayout.panelMaster>

        {/* 查詢的Search Panel 會渲染在Modal裡面 */}
        <MLayout.panelSearch>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className={`control-label `}>年度</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-3 xl:col-span-4">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_QL_CMP()}
                      data={opData.QL_YEAR}
                    />
                  </div>
                </div>
              )}
            />

            <Controller
              control={searchHookForm.control}
              name="searchData.APAYR_CMP"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                      <label className="control-label ">單位</label>
                    </div>

                    <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-3 xl:col-span-8">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.QL_ACORE_CMP}
                      />
                    </div>
                  </div>
                </>
              )}
            />

            <Controller
              control={searchHookForm.control}
              name="searchData.APAYR_CODE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                      <label className="control-label ">受款人代碼</label>
                    </div>

                    <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-3 xl:col-span-8">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                      />
                    </div>
                  </div>
                </>
              )}
            />

            <Controller
              control={searchHookForm.control}
              name="searchData.APAYR_NAME"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                      <label className="control-label ">受款人名稱</label>
                    </div>

                    <div className="col-span-4 sm:col-span-4 md:col-span-4 lg:col-span-3 xl:col-span-8">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                      />
                    </div>
                  </div>
                </>
              )}
            />
          </div>
        </MLayout.panelSearch>
        <PartialLayout.partialPanelPrint>
          <div className=" w-[200px] md:w-[500px]">
            <Controller
              control={searchHookForm.control}
              name="searchData.YEAR"
              render={({ field: { onChange, value } }) => (
                <div className="grid grid-cols-12 mb-1">
                  <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                    <label className="control-label ">年度</label>
                  </div>
                  <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-6">
                    <DropDown
                      value={value}
                      setValue={onChange}
                      onChange={() => GET_QL_CMP()}
                      data={opData.QL_YEAR}
                    />
                  </div>
                </div>
              )}
            />

            <Controller
              control={searchHookForm.control}
              name="searchData.APAYR_CMP"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                      <label className="control-label ">單位</label>
                    </div>

                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-6">
                      <DropDown
                        value={value}
                        setValue={onChange}
                        data={opData.QL_ACORE_CMP}
                      />
                    </div>
                  </div>
                </>
              )}
            />

            <Controller
              control={searchHookForm.control}
              name="searchData.SCODE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                      <label className="control-label ">受款人代碼-起</label>
                    </div>

                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                      />
                    </div>
                  </div>
                </>
              )}
            />

            <Controller
              control={searchHookForm.control}
              name="searchData.ECODE"
              render={({ field: { onChange, value } }) => (
                <>
                  <div className="grid grid-cols-12 mb-1">
                    <div className="col-span-4 sm:col-span-3 md:col-span-4 lg:col-span-4 xl:col-span-4 control-title pr-4">
                      <label className="control-label ">受款人代碼-迄</label>
                    </div>

                    <div className="col-span-4 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-4">
                      <Input
                        value={value ?? ""}
                        setValue={onChange}
                        type="text"
                      />
                    </div>
                  </div>
                </>
              )}
            />
          </div>
        </PartialLayout.partialPanelPrint>
      </MLayout>
    </>
  );
};

export default Index;
