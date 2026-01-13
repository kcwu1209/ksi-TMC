import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import PropTypes from "prop-types";

/**
 * @param {*} disabled 是否 disable
 * @param {*} icon 要顯示的 icon
 * @param {*} css  其他自定義的 css
 * @param {*} func 按下後啟動的 function
 * @param {*} text 按鈕名稱
 */

const NavButton = ({ disabled, icon, css, func, text }) => {
  return (
    <div className={`btn-section w-1/9 xl:w-1/11  ${css} `}>
      <button className={`web-btn btn-main`} onClick={func} disabled={disabled}>
        {icon && <FontAwesomeIcon inverse={true} icon={icon} />}
        <span className="hidden lg:inline">{text}</span>
      </button>
    </div>
  );
};

NavButton.propTypes = {
  disabled: PropTypes.bool,
  func: PropTypes.func,
  css: PropTypes.string,
  icon: PropTypes.any,
  text: PropTypes.string,
};

export default NavButton;
