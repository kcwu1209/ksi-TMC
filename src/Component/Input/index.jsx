import PropTypes from "prop-types";
import { DatePicker } from "../Calendar";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { newDeltaMD } from "../../assets/js/common";
import { isEmpty } from "../../Common/Function";

const baseClassName = `text-black bg-none bg-white  w-full
rounded border-solid border-[1px] focus:border-[2px] border-[#999] focus:border-[#5d8ee5] focus:outline-none focus:bg-white focus:shadow-input-focus
block h-[36px] leading-[1.42857143] pl-2 pr-2 shadow-input disabled:cursor-not-allowed disabled:bg-[#dddddd] disabled:opacity-100`;
const errorCss =
  "border-[#ff0000] border-required box shadow-[0_0_2px_1px_#b94a48] focus:border-required focus:shadow-[0_0_2px_1px_#b94a48] focus:border-[1px]";
const invoiceRegex = /^[A-Z]{2}[0-9]{8}$/;
const numberRegex = /^[-]?[0-9]+(.[0-9]{0,})?$/;
const pIntegerRegex = /^[0-9]+$/;
const floatingRegex = (floatingPoints) => {
  return new RegExp(`^[-]?[0-9]+(.[0-9]{0,${floatingPoints}})?$`);
};

/**
 * 文字遮罩
 * @param {string} type input的type
 * @param {string} val input綁定的value
 * @param {number} fromMask 從第幾碼開始遮
 * @param {number} maskCnt 遮幾碼
 * @returns {string} 遮罩後的文字
 */
const maskValue = (type, val, fromMask, maskCnt) => {
  if (type == "text") {
    const valArr = Array.from(val);
    let j = fromMask - 1;
    if (fromMask - 1 > valArr.length - 1) {
      return val;
    }
    for (let i = fromMask - 1; i < valArr.length; i++) {
      if (j - fromMask + 1 < maskCnt) {
        valArr[i] = "*";
        j++;
      }
    }
    return valArr.join("");
  }
  return val;
};

/**
 * 輸入的數字合不合法
 * @param {string} val 輸入的數字
 * @param {string} numberFormat 數字格式(正整數、浮點數)
 * @param {number} floatingPoints 小數點第幾位
 * @param {number} min 輸入數字的最小值
 * @param {number} max 輸入數字的最大值
 * @returns {bool} 輸入的數字合法性
 */
const isNumberOk = (val, numberFormat, floatingPoints, min, max) => {
  if (val) {
    if (!numberRegex.test(val)) {
      return false;
    }
    if (numberFormat == "pInteger") {
      if (!pIntegerRegex.test(val)) {
        return false;
      }
    }
    if (numberFormat == "float") {
      if (!floatingRegex(floatingPoints).test(val)) {
        return false;
      }
    }
    if (min && Number(val) < Number(min)) {
      return false;
    }
    if (max && Number(val) > Number(max)) {
      return false;
    }
  }
  return true;
};

/**
 * 對數字做千分位一撇
 * @param {string|number} value
 * @returns 千分位一撇的字串
 */
const thousandedNumber = (value) => {
  if (value === "0" || value === 0) {
    return "0";
  }

  return !isNaN(Number(value)) ? Number(value).toLocaleString("en-US") : "";
};

/**
 *
 * @param {string} value 要綁定的值
 * @param {Function} setValue 綁定的值的Change Function
 * @param {string} type Input種類，有text、number、tel、date、time、file、email、invoice(發票格式)
 * @param {string} placeholder 輸入說明
 * @param {boolean} multiple 檔案上傳是否多檔
 * @param {string} accept 檔案上傳的副檔格式
 * @param {string} max number的最大值或是date的最大值
 * @param {string} min number的最小值或是date的最小值
 * @param {boolean} isMask 是否要文字遮罩
 * @param {number} maskFrom 文字遮罩要從哪一碼開始遮
 * @param {number} maskCnt 文字遮罩遮幾碼
 * @param {string} numberFormat number格式，分pInteger(限正整數)、float(可輸入小數點
 * @param {number} floatingPoint number浮點數位數
 * @param {boolean} isThousandedNumber number是否顯示千分位
 * @param {string} id input的id屬性
 * @param {bool} disabled input的disabled屬性
 * @param {bool} allowNegative input的是否可以輸入負號
 * @param {string} dateType, 年月傳入yearmonth 年度傳入 year，用來判斷西元民國的日期欄位MAXLENGTH
 */
const Input = ({
  value,
  setValue,
  type,
  placeholder = "",
  multiple = false,
  accept,
  max,
  min,
  isMask = false,
  maskFrom = 1,
  maskCnt = 0,
  numberFormat = "pInteger",
  allowNegative = false,
  floatingPoint = 2,
  isThousandedNumber = false,
  isNumberText = false,
  id = "",
  disabled = false,
  onChange,
  style,
  error,
  onBlur,
  maxLength,
  onFocus,
  onFocusSelect = true,
  dateType,
}) => {
  //#region State
  const [firstInputType, setFirstInputType] = useState(
    type == "number" ? "text" : type
  );
  const [secondInputType, setSecondInputType] = useState("hidden");
  const [selectionStart, setSelectionStart] = useState(-1); //caret在Input的開始位置
  const [selectionEnd, setSelectionEnd] = useState(-1); //caret在Input的結束位置
  const [currentKeyCode, setCurrentKeyCode] = useState(""); //目前在keydown事件中按下的key
  //#endregion

  //#region Event
  //#region onChange事件
  /**
   * onChange事件
   * @param {Event} e DOM的event object
   */
  const handleChange = (e) => {
    let inputValue = e.target.value;
    if (type == "text" && isMask) {
      let tmpValue = value;
      const realSelectionEnd =
        selectionStart == selectionEnd ? selectionEnd + 1 : selectionEnd;
      if (inputValue.length > value.length) {
        //增碼
        const strtoAdd = inputValue.charAt(selectionStart);
        tmpValue =
          tmpValue.slice(0, selectionStart) +
          strtoAdd +
          tmpValue.slice(selectionStart);
      } else if (inputValue.length < value.length) {
        //減碼
        let insertValue = "";
        if (currentKeyCode != 8) {
          insertValue = inputValue.charAt(selectionStart);
        }
        if (insertValue) {
          tmpValue =
            tmpValue.slice(0, selectionStart) +
            insertValue +
            tmpValue.slice(realSelectionEnd);
        } else {
          tmpValue =
            tmpValue.substr(0, selectionStart - 1) +
            tmpValue.substr(selectionEnd);
        }
      }
      inputValue = tmpValue;
    }
    if (type == "text" && isNumberText) {
      inputValue = inputValue.replace(/[^\-\.0-9]/g, "");
    }
    if (type == "file") {
      if (!multiple) {
        inputValue = e.target.files[0];
      } else {
        inputValue = e.target.files;
      }
    }
    if (type == "number") {
      if (numberFormat == "pInteger") {
        inputValue = allowNegative
          ? inputValue.replace(/[^\-0-9]/g, "")
          : inputValue.replace(/[^0-9]/g, "");
        // 不允許開頭有多個負號
        if (inputValue.startsWith("--")) {
          return;
        }

        // 負號只能在開頭
        if (inputValue.indexOf("-") > 0) {
          return;
        }
        // 移除非整數開頭的 0，但保留小數點前的 0
        if (inputValue.length > 1 && inputValue.charAt(0) === "0") {
          inputValue = inputValue.substring(1);
        }
      } else {
        inputValue = allowNegative
          ? inputValue.replace(/[^\-\.0-9]/g, "")
          : inputValue.replace(/[^\.0-9]/g, "");
        // 不允許開頭有多個負號
        if (inputValue.startsWith("--")) {
          return;
        }

        // 負號只能在開頭
        if (inputValue.indexOf("-") > 0) {
          return;
        }

        // 不允許多個小數點
        if ((inputValue.match(/\./g) || []).length > 1) {
          return;
        }
        // 限制小數點位數
        const parts = inputValue.split(".");
        if (parts[1] && parts[1].length > floatingPoint) {
          return;
        }

        // 移除非整數開頭的 0，但保留小數點前的 0
        if (
          inputValue.length > 1 &&
          inputValue.charAt(0) === "0" &&
          inputValue.charAt(1) !== "."
        ) {
          inputValue = inputValue.substring(1);
        }
      }

      if (inputValue === "") {
        inputValue = "";
      }
    }
    setValue(inputValue);

    if (onChange) {
      onChange(inputValue);
    }
  };
  //#endregion
  //#region 失去焦點事件
  /**
   * 失去焦點事件
   * @param {Event} e DOM的Event Object
   * @param {Function} callBackFn 失去焦點的callback事件
   */
  const handleOnBlur = (e, callBackFn) => {
    let bluredVal = value;
    if (type == "number" && !isEmpty(bluredVal)) {
      // 移除末尾的小數點
      if (bluredVal.toString().endsWith(".")) {
        const newValue = bluredVal.slice(0, -1);
        bluredVal = newValue;
        setValue(bluredVal);
      }
      if (!isNumberOk(bluredVal, numberFormat, floatingPoint, min, max)) {
        let number = parseFloat(bluredVal);
        if (isNaN(number)) {
          setValue("");
          bluredVal = "";
        } else {
          if (numberFormat == "pInteger" || numberFormat == "") {
            setValue(parseInt(number));
            bluredVal = parseInt(number);
          }
          if (numberFormat == "float") {
            const regex = new RegExp(`^-?\\d+(\\.\\d{0,${floatingPoint}})?`);
            const strInput = number.toString();
            const match = strInput.match(regex);

            // 如果匹配，返回符合规则的部分；否则返回原值
            setValue(parseFloat(match ? match[0] : number));
            bluredVal = parseFloat(match ? match[0] : number);
          }
        }
      }
    } else if (type == "invoice") {
      if (!invoiceRegex.test(e.target.value)) {
        setValue("");
        bluredVal = "";
      }
    }
    if (typeof callBackFn == "function") {
      callBackFn(bluredVal);
    }
  };
  //#endregion
  //#region keyDown事件
  /**
   * keyDown事件
   * @param {Event} e DOM的Event Object
   */
  const handleKeyDown = (e) => {
    setCurrentKeyCode(e.keyCode);
  };
  //#endregion
  //* faXmark 清除目前值
  const handleRemove = (e) => {
    e.stopPropagation();
    setValue("");
    if (onChange) {
      onChange("");
    }
    if (onBlur) {
      onBlur();
    }
  };
  //#region type date的onChange事件
  /**
   * type date的onChange事件
   * @param {string} date datepicker回傳的date value
   */
  const handleDateChange = (date) => {
    setValue(date);
  };
  //#endregion
  //#endregion

  //#region Props

  //確認是否為日期來判斷長度
  const getMaxLength = () => {
    if (dateType) {
      const dateFormat = JSON.parse(localStorage.getItem("key"))?.dateType;

      switch (dateType) {
        case "yearmonth":
          return dateFormat === "tw" ? 5 : 6;
        case "year":
          return dateFormat === "tw" ? 3 : 4;
        default:
          return maxLength;
      }
    }
    return maxLength;
  };
  // 使用計算後的 maxLength
  const computedMaxLength = getMaxLength();

  const baseInputProps = {
    type: type,
    onChange: handleChange,
    className: `${baseClassName} ${error && errorCss} ${
      type == "number" ? "text-right" : "text-left"
    } pr-5`,
    placeholder,
    id: id ? id : undefined,
    onBlur,
    disabled,
    style,
    maxLength: computedMaxLength,
    onFocus: (e) => {
      e.target.select();
      if (onFocus) {
        onFocus(e);
      }
    },
  };
  let inputProps = {
    ...baseInputProps,
    value: value,
  };

  if (type == "file") {
    inputProps = {
      ...baseInputProps,
      className: `${baseClassName} w-full`,
      multiple,
      accept,
    };
  } else if (type == "number") {
    inputProps = {
      ...baseInputProps,
      value: value,
      type: "text",
    };
  } else if (type == "date") {
    inputProps = {
      ...baseInputProps,
      value: value,
      setValue: handleDateChange,
      onChange: () => {},
      max,
      min,
    };
  } else if (type == "invoice") {
    inputProps = {
      ...baseInputProps,
      value: value,
      onBlur: handleOnBlur,
    };
  }
  //#endregion

  //加入faXmark 移除功能 ，若非disable && 有值就跳出符號
  if (type == "date") {
    return <DatePicker {...inputProps} />;
  } else if (type == "text" && isMask) {
    return (
      <input
        value={maskValue(type, value, maskFrom, maskCnt)}
        {...baseInputProps}
        onKeyDown={handleKeyDown}
        onSelect={(e) => {
          setSelectionStart(e.target.selectionStart);
          setSelectionEnd(e.target.selectionEnd);
        }}
      />
    );
  } else if (type == "number" && isThousandedNumber) {
    return (
      <>
        <input
          className={`${baseClassName} text-right`}
          placeholder={placeholder}
          id={id ? id : undefined}
          disabled={disabled}
          style={style}
          type={firstInputType}
          onFocus={() => {
            setFirstInputType("hidden");
            setSecondInputType("text");
          }}
          value={thousandedNumber(value)}
          readOnly
        />
        <input
          type={secondInputType}
          onBlur={(e) => {
            handleOnBlur(e, (value) => {
              setFirstInputType("text");
              setSecondInputType("hidden");
            });
          }}
          onChange={handleChange}
          value={value}
          className={`${baseClassName} text-right`}
          placeholder={placeholder}
          id={id ? id : undefined}
          disabled={disabled}
          style={style}
          onFocus={(e) => {
            if (onFocusSelect) {
              //onFocus(e);
              e.target.select();
            }
          }}
        />
      </>
    );
  } else if (type == "number" && isNumberText) {
    return (
      <>
        <input
          className={`${baseClassName} text-right`}
          placeholder={placeholder}
          id={id ? id : undefined}
          disabled={disabled}
          style={style}
          type={firstInputType}
          onFocus={() => {
            setFirstInputType("hidden");
            setSecondInputType("text");
          }}
          value={value}
          readOnly
        />
        <input
          type={secondInputType}
          onBlur={(e) => {
            handleOnBlur(e, (value) => {
              setFirstInputType("text");
              setSecondInputType("hidden");
            });
          }}
          onChange={handleChange}
          value={value}
          className={`${baseClassName} text-right`}
          placeholder={placeholder}
          id={id ? id : undefined}
          disabled={disabled}
          style={style}
          onFocus={(e) => {
            if (onFocusSelect) {
              //onFocus(e);
              e.target.select();
            }
          }}
        />
      </>
    );
  } else if (type == "text" && isNumberText) {
    return (
      <div className="relative">
        <input {...inputProps} />
        <div className="absolute cursor-pointer right-2 top-1/2 transform -translate-y-1/2 scale-75">
          {!disabled && value != "" && (
            <FontAwesomeIcon
              className="text-gray-400"
              icon={faXmark}
              onClick={handleRemove}
            />
          )}
        </div>
      </div>
    );
  } else {
    return (
      <div className="relative">
        <input {...inputProps} />
        <div className="absolute cursor-pointer right-2 top-1/2 transform -translate-y-1/2 scale-75">
          {!disabled && value != "" && (
            <FontAwesomeIcon
              className="text-gray-400"
              icon={faXmark}
              onClick={handleRemove}
            />
          )}
        </div>
      </div>
    );
  }
};

Input.propTypes = {
  value: PropTypes.any,
  setValue: PropTypes.func.isRequired,
  type: PropTypes.string.isRequired,
  placeholder: PropTypes.string,
  multiple: PropTypes.bool,
  accept: PropTypes.string,
  max: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  min: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  isMask: PropTypes.bool,
  maskFrom: PropTypes.number,
  maskCnt: PropTypes.number,
  numberFormat: PropTypes.string,
  isThousandedNumber: PropTypes.bool,
  isNumberText: PropTypes.bool,
  floatingPoint: PropTypes.number,
  id: PropTypes.string,
  disabled: PropTypes.bool,
  onChange: PropTypes.func,
  style: PropTypes.object,
  error: PropTypes.any,
  onBlur: PropTypes.func,
  maxLength: PropTypes.number,
  onFocus: PropTypes.func,
  onFocusSelect: PropTypes.bool,
  allowNegative: PropTypes.bool,
  dateType: PropTypes.string,
};

export default Input;
