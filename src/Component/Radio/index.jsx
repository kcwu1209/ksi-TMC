import PropTypes from "prop-types";

/**
 *
 * @param {Array} items 選項資料，為array of object，text為顯示的文字，value為選的值，disabled為此選項是否要被禁止選取
 * @param {string} selectedValue 將選中的選項值帶入綁定的值
 * @param {Function} onSelectedValue 綁定的選中值
 * @param {boolean} disabled 此RadioGroup是否要全部被禁止選取
 */
const RadioGroup = ({
  items = [],
  selectedValue,
  onSelectedValue,
  disabled = false,
  onChange,
}) => {
  //#region Checkbox的onChange事件
  /**
   * Checkbox的onChange事件
   * @param {Event} e DOM的event object
   */
  const handleOnChange = (e) => {
    onSelectedValue(e.target.value);
    if (onChange) {
      onChange(e.target.value);
    }
  };
  //#endregion
  return (
    <div>
      {items.map((item, index) => {
        return (
          <Radio
            key={index}
            text={item.DESC}
            value={item.KEY}
            onChange={handleOnChange}
            disabled={disabled ? disabled : item.disabled}
            checked={selectedValue === item.KEY}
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
 * @param {Function} onChange 一般input radio的onChange
 * @param {boolean} disabled 此選項是否要被禁止選取
 * @param {boolean} checked 顯示是否要被勾選
 */
const Radio = ({
  text,
  value,
  onChange,
  disabled = false,
  checked = false,
}) => {
  return (
    <label
      className={`pl-[5px] inline-flex font-[400] items-center ${
        disabled ? "cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <input
        checked={checked}
        type="radio"
        value={value}
        onChange={onChange}
        className="cursor-pointer disabled:cursor-not-allowed"
        disabled={disabled}
      />
      <span className="ml-1">{text}</span>
    </label>
  );
};

RadioGroup.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      DESC: PropTypes.string,
      KEY: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      disabled: PropTypes.bool,
    })
  ).isRequired,
  disabled: PropTypes.bool,
  onSelectedValue: PropTypes.func.isRequired,
  selectedValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func,
};

Radio.propTypes = {
  text: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func,
  disabled: PropTypes.bool,
  checked: PropTypes.bool,
};

export default RadioGroup;
