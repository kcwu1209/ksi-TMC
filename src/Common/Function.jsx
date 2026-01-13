import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";
import { _doCopyRow, _doDelMutiDetailRow, _doRemoveRow } from "../Layout/mylib";
import { Controller } from "react-hook-form";
import { KsiEnum } from "../Common/Config";
/**
 * 物件是否為空
 * @param {Object} obj
 * @returns 物件是否為空
 */
function isEmpty(obj) {
  if (obj === undefined || obj === null || obj === "") {
    return true;
  }
  return false;
}

function isObjectEmpty(obj) {
  return Object.keys(obj).length === 0;
}

//必填屬性
function IsRequired(name, MasterClassOut, status) {
  if (MasterClassOut == null) {
    return false;
  }
  if (MasterClassOut.notNullField == null) {
    return false;
  }
  if (status == KsiEnum.status.browse) {
    return false;
  }
  return MasterClassOut.notNullField.includes(name);
}

//唯獨屬性
function IsReadOnly(name, MasterClassOut, status) {
  if (MasterClassOut == null) {
    return true;
  }
  //新增狀態
  if (status == KsiEnum.status.insert) {
    //不可修改
    if (MasterClassOut.noEditField.includes(name)) {
      return true;
    }
  } else if (status == KsiEnum.status.browse) {
    return true;
  }
  //其他狀態
  else {
    //不可修改，但可新增
    if (MasterClassOut.noEditButInsertField.includes(name)) {
      return true;
    }
    //不可修改
    if (MasterClassOut.noEditField.includes(name)) {
      return true;
    }
  }

  return false;
}

/**
 * 明細欄位是否必填
 */
function IsRequiredD(name, MasterClassOut, detailIndex, row, events) {
  let notNullField = [];
  if (detailIndex == -1) {
    notNullField = MasterClassOut.notNullField || [];
  } else {
    if (MasterClassOut.details && detailIndex < MasterClassOut.details.length) {
      notNullField = MasterClassOut.details[detailIndex].notNullField || [];
    }
  }

  if (notNullField.includes(name)) {
    return true;
  }

  let l_arg = new Object();
  l_arg.index = detailIndex;
  l_arg.oldRow = row;
  l_arg.fieldName = name;
  l_arg.notNullFields = [];

  if (events.isRequiredD) {
    events.isRequiredD(l_arg);
  }

  return l_arg.notNullFields.includes(name);
}

/**
 * 明細欄位是否唯讀
 * @param {string} name
 * @param {object} MasterClassOut
 * @param {number} status
 * @param {number} detailIndex
 * @param {object} row
 * @param {object} events
 * @returns
 */
function IsReadOnlyD(name, MasterClassOut, status, detailIndex, row, events) {
  let noEditField = [];
  let noEditButInsertField = [];
  if (detailIndex == -1) {
    noEditField = MasterClassOut.noEditField || [];
    noEditButInsertField = MasterClassOut.noEditButInsertField || [];
  } else {
    if (MasterClassOut.details && detailIndex < MasterClassOut.details.length) {
      noEditField = MasterClassOut.details[detailIndex].noEditField || [];
      noEditButInsertField =
        MasterClassOut.details[detailIndex].noEditButInsertField || [];
    }
  }

  let l_ReadOnlyFields = "";
  //新增狀態
  if (status == KsiEnum.status.insert) {
    //不可修改
    l_ReadOnlyFields = noEditField;
    if (l_ReadOnlyFields.includes(name)) {
      return true;
    }
  } else {
    l_ReadOnlyFields = noEditButInsertField;
    //不可修改
    if (l_ReadOnlyFields.includes(name)) {
      return true;
    }

    l_ReadOnlyFields = noEditField;
    if (l_ReadOnlyFields.includes(name)) {
      return true;
    }
  }

  //執行[不可俢改判斷]事件 isRequired----------------
  let l_arg = new Object();
  l_arg.index = detailIndex;
  l_arg.oldRow = row;
  l_arg.fieldName = name;
  l_arg.readOnlyFields = [];
  l_arg.allReadOnly = false;

  if (events.isReadOnlyD) {
    events.isReadOnlyD(l_arg);
  }

  //全部唯讀
  if (l_arg.allReadOnly) {
    return true;
  } else {
    return l_arg.readOnlyFields.includes(name);
  }
}

function nvl(obj, a_newValue) {
  if (obj === undefined || obj === null || obj === "") {
    return a_newValue;
  }
  return obj;
}

// 統一發票規則驗證
function taxIdValidator(id) {
  if (!/^\d{8}$/.test(id)) {
    return false;
  }

  let weight = [1, 2, 1, 2, 1, 2, 4, 1];
  let sum = 0;
  let idArr = id.split("").map(Number);

  for (let i = 0; i < idArr.length; i++) {
    let p = idArr[i] * weight[i];
    let s = Math.floor(p / 10) + (p % 10);
    s = s === 10 ? 0 : s;
    sum += s;
  }

  // 統一編號檢查碼，已修正為5
  let checkNum = 5;
  let isLegal =
    sum % checkNum === 0 || ((sum + 1) % checkNum === 0 && idArr[6] === 7);

  return isLegal;
}

/**
 * 新增一筆gridDetails
 * @param {Array} gridDetails 對應到angular版的gridDetails
 * @param {Boolean} a_Select 是否要加上選擇
 * @param {Boolean} a_Copy 是否要加上複製
 * @param {Boolean} a_Del 是否要加上刪除
 * @param {Array} columnDefs 明細資料的欄位
 * @param {Function} detailDeletingEvent 明細刪除前事件
 * @param {Function} detailDeletedEvent 明細刪除後事件
 * @param {Function} detailCopyedEvent 明細複製後事件
 * @param {Function} detailCopyingEvent 明細複製前事件
 * @param {import("react-hook-form").UseFieldArrayReturn} detailsDataHook 明細資料的資料建立
 * @param {string} detailsDataHookKeyName 該detailsData的keyName
 * @param {import("react-hook-form").UseFormReturn} hookForm 要綁定的masterHookForm物件
 */
function addDetails(
  gridDetails = [],
  a_Select = false,
  a_Copy = false,
  a_Del = false,
  columnDefs = [],
  detailDeletingEvent,
  detailDeletedEvent,
  detailCopyedEvent,
  detailCopyingEvent,
  detailsDataHook,
  detailsDataHookKeyName = "",
  hookForm,
  details = []
) {
  const l_cnt = gridDetails.length;
  if (nvl(a_Del, true)) {
    const title = "刪"; /*刪*/
    columnDefs.unshift({
      width: "30px",
      field: "Del___" + l_cnt,
      header: title,
      frozenType: "func",
      itemTemplate: (rawData, rowIdx) => {
        return (
          <button
            className="btn !text-[navy] !p-0"
            type="button"
            onClick={() => {
              const currentIndex = rowIdx;
              let a_arg = { cancel: false, async: false };
              // 檢查是否有 detailDeletingEvent，如果存在則调用
              if (typeof detailDeletingEvent === "function") {
                detailDeletingEvent(a_arg, currentIndex); // 调用刪除事件，传递 currentIndex
              }
              // 如果 a_arg.cancel 為 false 或者 detailDeletingEvent 不存在，則执行刪除
              if (!a_arg.cancel) {
                _doRemoveRow(
                  currentIndex,
                  detailsDataHook.remove,
                  l_cnt,
                  detailDeletingEvent,
                  detailDeletedEvent
                );
              }
            }}
          >
            <FontAwesomeIcon icon={faMinus} />
          </button>
        );
      },
    });
  }

  if (nvl(a_Copy, true)) {
    const title = "複"; /*複*/
    columnDefs.unshift({
      width: "30px",
      field: "Copy___" + l_cnt,
      header: title,
      frozenType: "func",
      itemTemplate: (rawData, rowIdx) => {
        let key = "";
        if (detailsDataHook.fields[rowIdx]) {
          key = detailsDataHook.fields[rowIdx][detailsDataHookKeyName];
        }
        return (
          <button
            className="btn !text-[navy] !p-0"
            type="button"
            onClick={() =>
              _doCopyRow(
                l_cnt,
                rawData,
                gridDetails,
                detailCopyedEvent,
                detailCopyingEvent,
                (dataIndex, l_newRow) => {
                  detailsDataHook.append(l_newRow);
                },
                details,
                hookForm
              )
            }
          >
            <FontAwesomeIcon icon={faPlus} />
          </button>
        );
      },
    });
  }
  if (nvl(a_Select, true)) {
    /*選 */
    columnDefs.unshift({
      width: "30px",
      field: "",
      selectable: true,
      frozenType: "func",
    });
  }

  let l_gridDetail = {
    columnDefs,
    dataIndex: l_cnt.toString(),
    events: {},
  };
  gridDetails.push(l_gridDetail);
}

//須配合設定檔民國/西元來設定最小字數
/**
 * 取得日期欄位驗證規則
 * @param {string} name - 欄位名稱
 * @param {string} dateType - 'year' | 'yearmonth'
 * @param {boolean} isRequired - 是否必填
 */
function getDateValidation(name, dateType, isRequired = false) {
  const systemDateType = JSON.parse(localStorage.getItem("key"))?.dateType;
  const isTW = systemDateType === "tw";

  const lengthConfig = {
    year: isTW ? 3 : 4,
    yearmonth: isTW ? 5 : 6,
  };

  const exampleConfig = {
    year: isTW ? "098" : "2025",
    yearmonth: isTW ? "09801" : "202501",
  };

  const length = lengthConfig[dateType];
  const example = exampleConfig[dateType];

  const rules = {
    ...(isRequired && {
      required: {
        value: true,
        message: `【${name}】不可空白!`,
      },
    }),
    minLength: {
      value: length,
      message: `【${name}】不足${length}字 (範例:${example})`,
    },
    maxLength: {
      value: length,
      message: `【${name}】超過${length}字 (範例:${example})`,
    },
  };

  // 如果是yearmonth類型，加入月份驗證
  if (dateType === "yearmonth") {
    rules.pattern = {
      value: isTW ? /^.{3}(0[1-9]|1[0-2])$/ : /^.{4}(0[1-9]|1[0-2])$/,
      message: `【${name}】月份必須是01-12`,
    };
  }

  return rules;
}

/**
 * 解析日期字串
 * @param {string} dateString - 日期字串 (tw: 1140506, ad: 20150506)
 * @param {string} part - 要取得的部分 ('year'|'yearmonth'|'month'|'day')
 * @returns {string} 解析後的日期部分
 */
const parseDateString = (dateString, part) => {
  if (!dateString) return "";

  const systemDateType = JSON.parse(localStorage.getItem("key"))?.dateType;
  const isTW = systemDateType === "tw";

  const parts = {
    tw: {
      year: dateString.substring(0, 3),
      yearmonth: dateString.substring(0, 5),
      month: dateString.substring(3, 5),
      day: dateString.substring(5, 7),
    },
    ad: {
      year: dateString.substring(0, 4),
      yearmonth: dateString.substring(0, 6),
      month: dateString.substring(4, 6),
      day: dateString.substring(6, 8),
    },
  };

  return parts[isTW ? "tw" : "ad"][part] || "";
};

/**
 * 根據指定的 KEY 值從資料陣列中取得對應的 DESC 描述文字
 * @param {Array} data - 要搜尋的資料陣列，每個元素應包含 KEY 和 DESC 屬性
 * @param {string} key - 要搜尋的 KEY 值
 * @returns {string} - 回傳找到的 DESC 值，若未找到則回傳空字串
 *
 * @example
 * const opData = [
 *   { KEY: "2024", DESC: "113" },
 *   { KEY: "2025", DESC: "114" }
 * ];
 * const twYear = getDescByKey(opData, "2025"); // 回傳 "114"
 */
const getDescByKey = (data, key) => {
  if (!data || !Array.isArray(data)) return "";

  const foundItem = data.find((item) => item.KEY === key);
  return foundItem ? foundItem.DESC : "";
};

const findLabelByUrlInArray = (data, targetUrl) => {
  for (const item of data) {
    // 若當前物件的 url 符合，就回傳 label
    if (item.url === targetUrl) {
      return item.label;
    }
    // 若有 children，則進行遞迴搜尋
    if (item.children && Array.isArray(item.children)) {
      const result = findLabelByUrlInArray(item.children, targetUrl);
      if (result) {
        return result;
      }
    }
  }
  return null;
};

export {
  isEmpty,
  isObjectEmpty,
  nvl,
  addDetails,
  IsRequired,
  IsReadOnly,
  IsRequiredD,
  IsReadOnlyD,
  taxIdValidator,
  getDateValidation,
  parseDateString,
  getDescByKey,
  findLabelByUrlInArray,
};
