import PropTypes from "prop-types";

/**
 *
 * @param {Array} items CheckboxGroup內容陣列
 * @param {Function} onSelectedValue CheckboxGroup的內容陣列Change Function
 * @param {boolean} disabled 是否全不能選
 * @param {Array} selectedValues 選定的值
 * @param {boolean} itmes中是否有true/false value
 */
const CheckboxGroup = ({
  items = [],
  onSelectedValue,
  disabled = false,
  selectedValues = [],
  isTrueFalseValue = false,
}) => {
  //#region Checkbox的onChange事件
  /**
   * Checkbox的onChange事件
   * @param {Event} e DOM的event object
   */
  const handleOnChange = (e, index) => {
    let tmpSelectedValues = Array.isArray(selectedValues)
      ? [...selectedValues]
      : [];
    if (e.target.checked) {
      if (isTrueFalseValue) {
        const falseIndex = tmpSelectedValues.findIndex(
          (x) => items[index].falseValue == x
        );
        if (falseIndex == -1) {
          tmpSelectedValues.push(items[index].trueValue);
        } else {
          tmpSelectedValues[falseIndex] = items[index].trueValue;
        }
      } else {
        tmpSelectedValues.push(e.target.value);
      }
    } else {
      if (isTrueFalseValue) {
        const trueIndex = tmpSelectedValues.findIndex(
          (x) => items[index].trueValue == x
        );
        tmpSelectedValues[trueIndex] = items[index].falseValue;
      } else {
        tmpSelectedValues = tmpSelectedValues.filter(
          (x) => x != e.target.value
        );
      }
    }
    onSelectedValue([...tmpSelectedValues]);
  };
  //#endregion
  return (
    <div>
      {items.map((item, index) => {
        return (
          <Checkbox
            key={item.value}
            text={item.text}
            value={item.value}
            onChange={(e) => handleOnChange(e, index)}
            disabled={disabled ? disabled : item.disabled}
            checked={
              Array.isArray(selectedValues)
                ? isTrueFalseValue
                  ? selectedValues.find((x) => x === item.trueValue)
                  : Boolean(selectedValues.find((x) => x === item.value))
                : false
            }
          />
        );
      })}
    </div>
  );
};

/**
 *
 * @param {string} text 要顯示的文字
 * @param {string} value 選的值
 * @param {Function} onChange 一般input checkbox的onChange
 * @param {boolean} disabled 此選項是否要被禁止選取
 * @param {boolean} checked 顯示是否要被勾選
 * @param {Object} trueValue 選擇後的值
 * @param {Object} falseValue 取消選擇後的值
 * @param {Object} selectedValue 綁定的值，給true/false value用
 * @param {Object} className class樣式
 */
export const Checkbox = ({
  text,
  value,
  onChange,
  disabled = false,
  checked = false,
  trueValue = null,
  falseValue = null,
  selectedValue = null,
  className = {},
}) => {
  const handleOnChange = (e) => {
    if (trueValue && falseValue) {
      if (e.target.checked) {
        onChange(trueValue);
      } else {
        onChange(falseValue);
      }
    } else {
      onChange(e);
    }
  };
  return (
    <label
      className={`inline-flex font-[400] items-center ${
        disabled ? "cursor-not-allowed" : "cursor-pointer"
      } ${className.root ? className.root : ""}`}
    >
      <input
        type="checkbox"
        value={value}
        onChange={handleOnChange}
        className="w-[20px] h-[20px] cursor-pointer disabled:cursor-not-allowed"
        disabled={disabled}
        checked={trueValue ? trueValue == selectedValue : checked}
      />
      <span className="ml-2">{text}</span>
    </label>
  );
};

CheckboxGroup.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      text: PropTypes.string,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      disabled: PropTypes.bool,
    })
  ).isRequired,
  disabled: PropTypes.bool,
  onSelectedValue: PropTypes.func.isRequired,
  selectedValues: PropTypes.array.isRequired,
  isTrueFalseValue: PropTypes.bool,
};

Checkbox.propTypes = {
  text: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  checked: PropTypes.bool,
  className: PropTypes.object,
  trueValue: PropTypes.any,
  falseValue: PropTypes.any,
  selectedValue: PropTypes.any,
};

export default CheckboxGroup;
