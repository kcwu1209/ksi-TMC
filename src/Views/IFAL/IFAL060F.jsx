/**
 * 程式名稱：資產折舊作業
 * 系統代號：IFAL060F
 * 作    者：張俊寓
 * 日    期：2025-02-18
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";
import TLayout from "../../Layout/T_Layout";
import DropDown from "../../Component/DropDown";
import Input from "../../Component/Input";
import swal from "../../Common/SweetAlert";
import RadioGroup from "../../Component/Radio";
import { DatePicker } from "../../Component/Calendar";
const Index = () => {
  const progNo = "IFAL060F";
  const [opData, setOpData] = useState({});
  const masterHookForm = useForm();
  const events = {
    inited: () => {
      masterHookForm.setValue("searchData.CTYPE", "1");
      masterHookForm.setValue("searchData.SEL", "1");
    },
    customOnClick: () => {
      doPost();
    },
  };
  /**
   * 「作帳年月」變更處理函數
   */
  const handleActYearChange = () => {
    const dateType = JSON.parse(localStorage.getItem("key")).dateType;
    const value = masterHookForm.watch("searchData.ACTYEAR");

    const isValidYearMonth = (value) => {
      const regex =
        dateType === "tw" ? /^\d{3}0[1-9]|1[0-2]$/ : /^\d{4}0[1-9]|1[0-2]$/;
      if (dateType === "tw") {
        return value.length === 5 && regex.test(value);
      } else {
        return value.length === 6 && regex.test(value);
      }
    };

    if (isValidYearMonth(value)) {
      const year = parseInt(value.slice(0, value.length - 2), 10);
      const month = parseInt(value.slice(-2), 10) - 1; // Convert to zero-indexed month
      const lastDayOfMonth =
        year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
          ? [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
          : [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

      masterHookForm.setValue(
        "searchData.BDATE",
        `${year}${String(month + 1).padStart(2, "0")}01`
      );
      masterHookForm.setValue(
        "searchData.EDATE",
        `${year}${String(month + 1).padStart(2, "0")}${lastDayOfMonth[month]}`
      );
    } else {
      // 若為不合法的邏輯時 清空 日期起訖
      masterHookForm.setValue("searchData.BDATE", "");
      masterHookForm.setValue("searchData.EDATE", "");
    }
  };
  /**
   * 「單位」變更處理函數
   */
  const handleCmpChange = () => {
    const quAstYear = () => {
      const l_delta = newDeltaQuOther();
      l_delta.name = "GET_ACTYEAR";

      const { CMP } = masterHookForm.getValues("searchData");
      Object.assign(l_delta.oldRow, { CMP: CMP });

      doQuOther(progNo, l_delta)
        .then((res) => {
          masterHookForm.setValue("searchData.ACTYEAR", res.ACTYEAR);
          handleActYearChange();
        })
        .catch((error) => {
          console.error("query GET_ACTYEAR error", error);
          swal.fire("取得【作帳年月】失敗", "API Fetching Error", "error");
        });
    };

    quAstYear();
  };

  /**
   * 「開始」點擊事件執行折舊作業
   */
  const doPost = () => {
    const l_delta = newDeltaQuOther();
    l_delta.name = "DO_COUNT";

    const { CMP, ACTYEAR, CTYPE, SEL } = masterHookForm.getValues("searchData");

    Object.assign(l_delta.oldRow, {
      CMP: CMP,
      ACTYEAR: ACTYEAR,
      CTYPE: CTYPE,
      SEL: SEL,
    });

    doQuOther(progNo, l_delta)
      .then((res) => {
        swal.fire(res.msg, "", "success");
      })
      .catch((error) => {
        console.error("query DO_COUNT error", error);
        swal.fire("執行失敗", "", "error");
      });
  };

  return (
    <TLayout
      title="資產折舊作業(IFAL060F)"
      progNo={progNo}
      masterHookForm={masterHookForm}
      events={events}
      setOpData={setOpData}
      swalTitle={"確定進行折舊作業?"}
    >
      <TLayout.panelMaster>
        <div className="my-[2rem]">
          {/* 單位別 */}
          <Controller
            control={masterHookForm.control}
            name="searchData.CMP"
            rules={{
              required: {
                value: true,
                message: "【單位別】不可空白",
              },
            }}
            render={({ field: { onChange, value } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-1 control-title">
                  <label className="control-label required-label">單位別</label>
                </div>
                <div className="col-span-4">
                  <DropDown
                    value={value ?? ""}
                    setValue={onChange}
                    onChange={() => {
                      handleCmpChange();
                    }}
                    data={opData?.DL_LAST_CMP ?? []}
                  />
                </div>
              </div>
            )}
          />
          {/* 單據類別 */}
          {/* <div className="grid grid-cols-12 mb-1">
            <div className="col-span-1 control-title">
              <label className="control-label">單據類別</label>
            </div>
            <div className="col-span-10 flex items-center">
              <Controller
                control={masterHookForm.control}
                name="searchData.CARDNO"
                render={({ field: { onChange, value } }) => (
                  <RadioGroup
                    selectedValue={value ?? ""}
                    onSelectedValue={onChange}
                    items={[
                      { KEY: "1", DESC: "取得" },
                      { KEY: "2", DESC: "減少" },
                      { KEY: "3", DESC: "狀態異動" },
                      { KEY: "4", DESC: "移轉" },
                      { KEY: "5", DESC: "改良/重估" },
                    ]}
                  />
                )}
              />
            </div>
          </div> */}
          {/* 作帳年月 */}
          <Controller
            control={masterHookForm.control}
            name="searchData.ACTYEAR"
            rules={{
              required: {
                value: true,
                message: "【作帳年月】不可空白",
              },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <div className="grid grid-cols-12 mb-1">
                <div className="col-span-1 control-title">
                  <label className="control-label required-label">
                    作帳年月
                  </label>
                </div>
                <div className="col-span-4">
                  <Input
                    value={value ?? ""}
                    setValue={onChange}
                    type="text"
                    dateType={"yearmonth"}
                    disabled
                  />
                </div>
              </div>
            )}
          />
          {/* 日期起訖 必填 */}
          {/* <div className="grid grid-cols-12 mb-1">
            <div className="col-span-1 control-title">
              <label className="control-label required-label">日期起訖</label>
            </div>
            <div className="col-span-4 flex">
              <Controller
                control={masterHookForm.control}
                name="searchData.BDATE"
                rules={{
                  required: {
                    value: true,
                    message: "【日期起訖】不可空白",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <DatePicker
                    value={value ?? ""}
                    setValue={onChange}
                    disabled
                  />
                )}
              />
              <div className="mx-2 self-center">~</div>
              <Controller
                control={masterHookForm.control}
                name="searchData.EDATE"
                rules={{
                  required: {
                    value: true,
                    message: "【日期起訖】不可空白",
                  },
                }}
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <DatePicker
                    value={value ?? ""}
                    setValue={onChange}
                    disabled
                  />
                )}
              />
            </div>
          </div> */}
          {/* 部門起訖 */}
          {/* <div className="grid grid-cols-12 mb-1">
            <div className="col-span-1 control-title">
              <label className="control-label">部門起訖</label>
            </div>
            <div className="col-span-4 flex">
              <Controller
                control={masterHookForm.control}
                name="searchData.BDEP"
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <DropDown
                    value={value ?? ""}
                    setValue={onChange}
                    data={opData?.DL_LAST_KEEP_DEPT ?? []}
                  />
                )}
              />
              <div className="mx-2 self-center">~</div>
              <Controller
                control={masterHookForm.control}
                name="searchData.EDEP"
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <DropDown
                    value={value ?? ""}
                    setValue={onChange}
                    data={opData?.DL_LAST_KEEP_DEPT ?? []}
                  />
                )}
              />
            </div>
          </div> */}
          {/* 單號起訖 input BILLBNO ~ BILLENO */}
          {/* <div className="grid grid-cols-12 mb-1">
            <div className="col-span-1 control-title">
              <label className="control-label">單號起訖</label>
            </div>
            <div className="col-span-4 flex">
              <Controller
                control={masterHookForm.control}
                name="searchData.BNO"
                render={({ field: { onChange, value } }) => (
                  <Input
                    value={value ?? ""}
                    setValue={onChange}
                    type="number"
                    className="w-1/2"
                  />
                )}
              />
              <div className="mx-2 self-center">~</div>
              <Controller
                control={masterHookForm.control}
                name="searchData.ENO"
                render={({ field: { onChange, value } }) => (
                  <Input
                    value={value ?? ""}
                    setValue={onChange}
                    type="number"
                    className="w-1/2"
                  />
                )}
              />
            </div>
          </div> */}
          {/* 續提選擇 */}
          <div className="grid grid-cols-12 mb-1 pt-2">
            <div className="col-span-1 control-title">
              <label className="control-label">續提選擇</label>
            </div>
            <div className="col-span-10 flex items-center">
              <Controller
                control={masterHookForm.control}
                name="searchData.SEL"
                render={({ field: { onChange, value } }) => (
                  <RadioGroup
                    selectedValue={value ?? ""}
                    onSelectedValue={onChange}
                    items={[
                      { KEY: "1", DESC: "提至耐用年限" },
                      { KEY: "2", DESC: "殘值續提" },
                    ]}
                  />
                )}
              />
            </div>
          </div>
          {/* 執行方式 */}
          <div className="grid grid-cols-12 mb-1 pt-2">
            <div className="col-span-1 control-title"></div>
            <div className="col-span-10 flex items-center">
              <Controller
                control={masterHookForm.control}
                name="searchData.CTYPE"
                render={({ field: { onChange, value } }) => (
                  <RadioGroup
                    selectedValue={value ?? ""}
                    onSelectedValue={onChange}
                    items={[
                      { KEY: "1", DESC: "折舊試算" },
                      { KEY: "2", DESC: "折舊計算" },
                    ]}
                  />
                )}
              />
            </div>
          </div>
        </div>
      </TLayout.panelMaster>
    </TLayout>
  );
};

export default Index;
