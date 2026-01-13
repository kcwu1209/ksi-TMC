import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAngleDown,
  faXmark,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";
import { createPortal } from "react-dom";

/**
 * 輸入框樣式
 */
const dropdownBasicClass = `text-black bg-none bg-white
rounded border-solid border-[1px]  border-[#999]
block h-[36px] leading-[1.42857143] pl-[2px] shadow-input`;

/**
 * 多選已選擇option 顯示再輸入框的樣式
 */
const dropdownMutiSelectedOptionClass = `border-[1px] border-solid border-gray-400 text-sm  bg-gray-200 pt-[1px] px-[3px]`;

/**
 * 元件設定值
 */
const dropdownSetting = Object.freeze({
  defaultSize: 6, //預設卷軸高度多少個選項
  selectedColor: "bg-[#1967d2]", //選中顏色
  optionHoverColor: "hover:bg-[#1967d2]", //選項hover顏色
});

/**
 * 取得選單最高高度
 * @param {JSX.Element} ref 選項ref
 * @param {number} size size
 * @returns maxHeight高度
 */
const handleDropDownHeight = (ref, size) => {
  let numberSize = parseInt(size);
  let obj = { maxHeight: null };
  if (Number.isInteger(numberSize) && numberSize > 0) {
    obj.maxHeight = `${numberSize * ref.current?.offsetHeight}px`;
  } else {
    obj.maxHeight = `${
      dropdownSetting.defaultSize * ref.current?.offsetHeight
    }px`;
  }
  return obj;
};

/**
 *
 * @param {*} value   multiple = true value為陣列
 * @param {*} setValue
 * @param {*} data  選項陣列
 * @param {*} placeholder
 * @param {*} size   卷軸高度多少個選項
 * @param {*} multiple  是否為多選
 * @param {*} filterable 是否可查詢
 * @param {*} clearable  是否可清除
 * @param {*} disabled  是否禁用
 * @returns
 */
const DropDown = ({
  value,
  setValue,
  onChange,
  data,
  placeholder,
  size,
  multiple,
  filterable = true,
  clearable = true,
  disabled = false,
}) => {
  const props = {
    value: value,
    setValue: setValue,
    onChange: onChange,
    data: data,
    placeholder: placeholder,
    size: size,
    filterable: filterable,
    clearable: clearable,
    disabled: disabled,
  };
  if (!multiple) {
    return <DropDownSingle {...props} />;
  } else {
    return <DropDownMuti {...props} />;
  }
};

const DropDownSingle = ({
  value,
  setValue,
  onChange,
  data,
  placeholder,
  size,
  filterable,
  clearable,
  disabled,
}) => {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const dropdownRef = useRef(null);
  const liRef = useRef(null);
  const filterInputRef = useRef(null);
  const optionRef = useRef();
  const valueRef = useRef();
  const nowFocusRef = useRef();
  const [focus, setFocus] = useState();
  /**
   * 觸發onChange事件
   * @param {*} data 要丟出資料
   */
  const DropDownSingleTriggerOnChange = (data) => {
    if (onChange) {
      onChange(data);
    }
  };

  /**
   * 清除filter
   */
  const clearFilter = () => {
    if (filterable) {
      setSearch("");
    }
  };

  const handleSetValue = (v) => {
    if (v === "") return; // 忽略無效值
    valueRef.current = v;
    setValue(v);
  };

  /**
   * faXmark 清除
   * @param {Event} e
   */
  const handleRemove = (e) => {
    e.stopPropagation();
    if (value) {
      handleSetValue(null);
      DropDownSingleTriggerOnChange("");
    }
    clearFilter();
  };

  /**
   * 選項點擊
   * @param {object} option
   */
  const handleOnClick = (option) => {
    const currentFocusOption = data.find((opt) => opt.KEY === focus);
    if (currentFocusOption) {
      handleSetValue(currentFocusOption.KEY); // 更新值
      DropDownSingleTriggerOnChange(currentFocusOption.KEY); // 觸發事件
      setOpen(false); // 關閉選單
      clearFilter(); // 清除篩選條件
    }
  };

  /**
   * 輸入框點擊事件
   * @returns
   */
  const handleContainerOnClick = () => {
    if (disabled) {
      return;
    }
    if (filterable) {
      setOpen(true);
      filterInputRef.current?.focus();
    } else {
      setOpen(!open);
    }
  };

  /**
   * render輸入框
   * @returns dom element
   */
  const handleRenderFilter = () => {
    let renderDom;
    let showLabel = data.find((x) => x.KEY === value)?.DESC || "";
    let canShowPlaceHolder = placeholder && !showLabel;

    if (filterable) {
      renderDom = (
        <>
          {!disabled ? (
            <div className="col-start-1  row-start-1 ">
              <input
                ref={filterInputRef}
                type="text"
                className=" h-full outline-none "
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          ) : null}
          {!search && (
            <span
              className={` col-start-1  row-start-1 ${
                canShowPlaceHolder ? "text-gray-400 " : ""
              }  `}
            >
              {canShowPlaceHolder ? placeholder : showLabel}
            </span>
          )}
        </>
      );
    } else {
      renderDom = (
        <>
          <span className={`${canShowPlaceHolder ? "text-gray-400" : ""}`}>
            {canShowPlaceHolder ? placeholder : showLabel}
          </span>
        </>
      );
    }
    return renderDom;
  };

  /**
   * render下拉選單dom
   * @returns  下拉選單dom
   */
  // 監聽 search 的變化，每次過濾時設置焦點為第一個匹配項
  useEffect(() => {
    if (search && data.length > 0) {
      const filteredOptions = data.filter((option) => {
        // 確保 option.DESC 是有效字符串
        let desc =
          typeof option.DESC === "string" ? option.DESC.toLowerCase() : "";
        return desc.includes(search.toLowerCase());
      });

      if (filteredOptions.length > 0) {
        // 設置焦點為第一個匹配項
        handleSetFocus(filteredOptions[0].KEY);
      }
    }
  }, [search, data]);

  const escapeRegExp = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // $& 表示整個匹配到的字符串
  };

  // 渲染選項列表
  const handleRenderOption = () => {
    // 先排除掉為 null 或 undefined 的選項
    let validData = data.filter((x) => x !== null && x !== undefined);

    let filterOptions = validData;

    // 如果有搜索内容，過濾出符合條件的選項
    if (search) {
      // 先轉譯用戶輸入的特殊字符
      let escapedSearch = escapeRegExp(search.toLowerCase());
      let pattern = new RegExp(escapedSearch);

      filterOptions = validData.filter((x) => {
        // 處理 x.DESC 是 null、undefined 或不是字符串的情况
        let l = typeof x.DESC === "string" ? x.DESC.toLowerCase() : ""; // 確保是字符串類型
        return pattern.test(l);
      });
    }

    return filterOptions.length === 0 ? (
      <li className={`py-3 px-3`}>
        <span className="ml-1 text-gray-800">查無資料</span>
      </li>
    ) : (
      <>
        {filterOptions.map((option, index) => (
          <li
            key={index}
            data-key={option.KEY}
            className={`py-3 px-3 cursor-pointer ${
              focus === option.KEY // 滑鼠移入高亮的條件
                ? "bg-[#1967d2] text-white"
                : value === option.KEY && !focus // 如果沒有焦點，顯示選中的值
                ? "bg-[#1967d2] text-white"
                : "text-black"
            }`}
            onClick={() => handleOnClick(option)}
            onMouseEnter={() => handleSetFocus(option.KEY)} // 滑鼠移入時設置焦點
            onMouseLeave={() => handleSetFocus(null)} // 滑鼠移開時清除焦點
          >
            {option.icon}
            {option.DESC && <span className="ml-1">{option.DESC}</span>}
          </li>
        ))}
      </>
    );
  };

  /**
   * 點擊選單外關閉
   * @param {Event} event
   */
  const handleClickOutside = (event) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target) &&
      buttonRef.current &&
      !buttonRef.current.contains(event.target)
    ) {
      setOpen(false);
      //handleSetFocus("");
      clearFilter();
    }
  };

  /**
   * 設定 focus資料
   * @param {*} key
   */
  const handleSetFocus = (key) => {
    if (focus !== key) {
      if (key !== "") {
        setFocus(key); // 更新焦點
        // nowFocusRef.current = key; // 同步當前焦點
        // const highlightedOption = data.find((option) => option.KEY === key);
      }
    }
  };

  /**
   * keydown 事件 focus
   * @param {Event} event
   * @returns
   */
  const handleFocus = (event) => {
    // 如果是通過 Tab 鍵，展開下拉選單
    if (event.type === "focus" && event.relatedTarget) {
      setOpen(true); // 打開選單
      return;
    }

    // 檢查選單是否已關閉
    if (dropdownRef.current.dataset.open === "0") {
      return;
    }

    // 處理鍵盤導航邏輯
    if (!["ArrowUp", "ArrowDown", "Enter"].includes(event.key)) {
      return;
    }
    event.preventDefault();

    const liElements = optionRef.current.querySelectorAll("li");

    const liArray = Array.from(liElements).map((liElement, _index) => ({
      index: _index,
      key: liElement.dataset.key,
      value: liElement,
    }));

    let nowKey = focus || value; // 當前的焦點獲選中的項目

    if (event.key === "ArrowUp" && nowKey) {
      let nowObj = liArray.find((obj) => obj.key === nowKey);
      if (nowObj && nowObj.index > 0) {
        handleSetFocus(liArray[nowObj.index - 1].key);
        liArray[nowObj.index - 1].value.scrollIntoView({ block: "nearest" });
      }
    } else if (event.key === "ArrowDown") {
      if (!nowKey) {
        handleSetFocus(liArray[0].key);
        liArray[0].value.scrollIntoView({ block: "nearest" });
      } else {
        let nowIndex = liArray.find((obj) => obj.key === nowKey).index;
        if (nowIndex < liArray.length - 1) {
          handleSetFocus(liArray[nowIndex + 1].key);
          liArray[nowIndex + 1].value.scrollIntoView({ block: "nearest" });
        }
      }
    } else if (event.key === "Enter" && focus) {
      handleOnClick({
        KEY: focus, // 選中當前焦點的值
      });
    }
  };

  const handleBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      // 如果焦點移出組件範圍，關閉選單
      if (focus) {
        handleSetValue(focus); // 設置當前高亮的值
        DropDownSingleTriggerOnChange(focus); // 觸發外部 onChange 回調
      }
      setOpen(false); // 關閉選單
      handleSetFocus(null); // 清除高亮焦點
      clearFilter(); // 如果有搜索框，清空搜索內容
    }
  };

  // 當選單打開時，將焦點設置為當前選中的值
  useEffect(() => {
    if (open) {
      const liElements = optionRef.current?.querySelectorAll("li");
      const container = optionRef.current; // 下拉選單的容器

      if (liElements && container) {
        const liArray = Array.from(liElements);
        const currentFocusKey = focus || value;

        // 找到當前選中或高亮的選項
        const targetElement = liArray.find(
          (li) => li.dataset.key === currentFocusKey
        );

        if (targetElement) {
          // 容器内滾動到目標選項的位置
          const offsetTop = targetElement.offsetTop;
          container.scrollTop = offsetTop - container.clientHeight / 2;
        }
      }
    }
  }, [open]); // 僅在 open 狀態變化時執行

  const handleDropDownStyle = () => {
    if (!buttonRef.current || !dropdownRef.current) {
      return {
        visibility: "hidden",
      };
    }

    const buttonRect = buttonRef.current.getBoundingClientRect();
    const dropdownHeight = dropdownRef.current.offsetHeight;
    const dropdownWidth = dropdownRef.current.offsetWidth;
    const spaceBelow = window.innerHeight - buttonRect.bottom;
    const spaceAbove = buttonRect.top;
    const spaceRight = window.innerWidth - buttonRect.left;
    const spaceLeft = buttonRect.right;

    let top, bottom, left, right;

    // 判斷垂直
    if (spaceBelow >= dropdownHeight) {
      // 向下
      top = `${buttonRect.bottom}px`;
      bottom = "auto";
    } else if (spaceAbove >= dropdownHeight) {
      // 向上
      top = "auto";
      bottom = `${window.innerHeight - buttonRect.top}px`;
    } else {
      // Default
      top = `${buttonRect.bottom}px`;
      bottom = "auto";
    }

    // 判斷水平
    if (spaceRight >= dropdownWidth) {
      // 向右
      left = `${buttonRect.left}px`;
      right = "auto";
    } else if (spaceLeft >= dropdownWidth) {
      // 向左
      left = "auto";
      right = `${window.innerWidth - buttonRect.right}px`;
    } else {
      // Default
      left = `${buttonRect.left}px`;
      right = "auto";
    }

    return {
      minWidth: `${buttonRef.current.clientWidth}px`,
      position: "fixed",
      top: top,
      bottom: bottom,
      left: left,
      right: right,
      visibility: open ? "visible" : "hidden",
    };
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleFocus);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleFocus);
    };
  });

  return (
    <div className="relative w-full">
      <div
        ref={buttonRef}
        className={` ${dropdownBasicClass} flex`}
        style={{
          backgroundColor: disabled ? "#ddd" : "white",

          cursor: disabled ? "not-allowed" : "pointer",
        }}
        onClick={handleContainerOnClick}
        onFocus={handleFocus} // 焦點事件
        onBlur={handleBlur} // 失焦事件
      >
        <div className="ml-1 h-full flex-grow flex items-center  overflow-hidden ">
          <div
            className={`w-full text-nowrap  grid items-center overflow-hidden h-full ml-1`}
          >
            {handleRenderFilter()}
          </div>
          {data.find((x) => x.KEY === value) && clearable && !disabled && (
            <div
              className="h-full flex items-center justify-center "
              onClick={handleRemove}
            >
              <FontAwesomeIcon
                icon={faXmark}
                className="text-gray-400 cursor-pointer text-sm ml-2"
              ></FontAwesomeIcon>
            </div>
          )}
        </div>
        <div className=" flex items-center justify-center mx-2">
          <FontAwesomeIcon
            icon={faAngleDown}
            className="text-gray-500"
          ></FontAwesomeIcon>
        </div>
      </div>
      {createPortal(
        <div
          ref={dropdownRef}
          data-open={open ? "1" : "0"}
          className={` bg-white z-50 shadow-md rounded  mt-[2px] border-[1px] border-solid  border-gray-300
             transition-all duration-[20ms] origin-top transform  ${
               open && !disabled ? "scale-y-100 " : "scale-y-0 "
             }`}
          style={handleDropDownStyle()}
        >
          <div className="overflow-y-auto">
            <ul
              ref={optionRef}
              className="whitespace-nowrap list-none"
              style={{
                maxHeight: `${size * liRef.current?.offsetHeight || 200}px`, // 限制高度
                overflowY: "auto", // 確保出現捲軸
              }}
            >
              {handleRenderOption(data)}
            </ul>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

const DropDownMuti = ({
  value,
  setValue,
  onChange,
  data,
  placeholder,
  size,
  filterable,
  clearable,
  disabled,
}) => {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const dropdownRef = useRef(null);
  const liRef = useRef(null);
  const filterInputRef = useRef(null);

  /**
   * 觸發onChange事件
   * @param {*} data 要丟出資料
   */
  const DropDownMutiTriggerOnChange = (data) => {
    if (onChange) {
      onChange(data);
    }
  };

  /**
   * 找出目前選中選項
   * @param {Array} valueArray 目前值 陣列
   * @param {Array} itemsArray 選項 陣列
   * @returns 選中選項陣列
   */
  const findValueOptions = (valueArray, itemsArray) => {
    if (!valueArray) {
      return [];
    }
    let valueHash = {};
    valueArray.forEach((value) => {
      valueHash[value] = true;
    });

    let matchedLabels = [];
    itemsArray.forEach((item) => {
      if (valueHash[item.KEY]) {
        matchedLabels.push(item);
      }
    });

    return matchedLabels;
  };

  /**
   * 清除filter
   */
  const clearFilter = () => {
    if (filterable) {
      setSearch("");
    }
  };

  /**
   * faXmark 清除目前值
   * @param {Event} e
   */
  const handleRemove = (e) => {
    e.stopPropagation();
    setValue([]);
    DropDownMutiTriggerOnChange([]);
    clearFilter();
  };

  /**
   * 單個選項刪除事件
   * @param {Event} e
   * @param {Array} option 要刪除的選項
   * @returns
   */
  const handleMutiSpanRemove = (e, option) => {
    e.stopPropagation();
    if (disabled) {
      return;
    }
    value = value.filter((x) => x !== option.KEY);
    setValue([...value]);
    DropDownMutiTriggerOnChange(value);
  };

  /**
   * 輸入框點擊事件
   * @returns
   */
  const handleContainerOnClick = () => {
    if (disabled) {
      return;
    }

    if (filterable) {
      setOpen(true);
      if (filterInputRef.current) {
        filterInputRef.current.focus();
      }
    } else {
      setOpen(!open);
    }
  };

  /**
   * 選項點擊事件  若isSelected = true，則取消選取
   * @param {object} option
   * @param {boolean} isSelected
   */
  const handleMutiOnClick = (option, isSelected) => {
    if (Array.isArray(value)) {
      if (isSelected) {
        value = value.filter((x) => {
          return x !== option.KEY;
        });
      } else {
        value.push(option.KEY);
      }
    } else {
      value = [option.KEY];
    }
    setValue([...value]);
    DropDownMutiTriggerOnChange(value);
  };

  /**
   * render 輸入框
   * @returns dom element
   */
  const handleFilter = () => {
    let renderDom;
    let nowList = findValueOptions(value, data);

    if (filterable) {
      renderDom = (
        <>
          {nowList.map((option, index) => (
            <span key={index} className={`${dropdownMutiSelectedOptionClass}`}>
              {option.DESC}
              <FontAwesomeIcon
                icon={faXmark}
                className={`${
                  disabled ? "cursor-not-allowed" : "cursor-pointer"
                } text-xs ml-1`}
                onClick={(e) => handleMutiSpanRemove(e, option)}
              ></FontAwesomeIcon>
            </span>
          ))}
          <div className="grid">
            {!disabled ? (
              <input
                ref={filterInputRef}
                type="text"
                autoComplete="off"
                className="col-start-1  row-start-1 pl-1 min-w-[2px]  h-full outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: search ? "" : "5px" }}
              />
            ) : null}
            {placeholder && nowList.length === 0 && !search && (
              <span
                className={`text-gray-400 pl-[5px] col-start-1  row-start-1`}
              >
                {placeholder}
              </span>
            )}
          </div>
        </>
      );
    } else {
      renderDom = (
        <>
          {placeholder && nowList.length === 0 && (
            <span className={`text-gray-400 pl-[5px]`}>{placeholder}</span>
          )}
          {nowList.map((option, index) => (
            <span key={index} className={`${dropdownMutiSelectedOptionClass}`}>
              {option.DESC}
              <FontAwesomeIcon
                icon={faXmark}
                className={`${
                  disabled ? "cursor-not-allowed" : "cursor-pointer"
                } text-xs ml-1`}
                onClick={(e) => handleMutiSpanRemove(e, option)}
              ></FontAwesomeIcon>
            </span>
          ))}
        </>
      );
    }

    return renderDom;
  };

  /**
   * render選單
   * @returns dom element
   */
  const handleRenderOption = () => {
    let domArray = [];

    data.map((option, index) => {
      if (search) {
        let pattern = new RegExp(search.toLowerCase());
        if (!pattern.test(option.DESC.toLowerCase())) {
          return;
        }
      }
      let isSelected = Array.isArray(value) && value.includes(option.KEY);
      domArray.push(
        <li
          key={index}
          className={`py-3 px-3 cursor-pointer ${
            isSelected
              ? dropdownSetting.selectedColor
              : dropdownSetting.optionHoverColor
          }`}
          onClick={() => handleMutiOnClick(option, isSelected)}
          {...(index === 0 ? { ref: liRef } : {})}
        >
          {option.icon}
          {option.DESC && <span className="ml-1">{option.DESC}</span>}
        </li>
      );
    });

    return domArray.length > 0 ? (
      domArray
    ) : (
      <li className={`py-3 px-3 `}>
        <span className="ml-1">查無資料</span>
      </li>
    );
  };

  /**
   * 點擊元件外關閉事件
   * @param {Event} event
   */
  const handleClickOutside = (event) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target) &&
      buttonRef.current &&
      !buttonRef.current.contains(event.target)
    ) {
      setOpen(false);
      clearFilter();
    }
  };

  const handleDropDownStyle = () => {
    if (!buttonRef.current || !dropdownRef.current) {
      return {
        visibility: "hidden",
      };
    }

    const buttonRect = buttonRef.current.getBoundingClientRect();
    const dropdownHeight = dropdownRef.current.offsetHeight;
    const dropdownWidth = dropdownRef.current.offsetWidth;
    const spaceBelow = window.innerHeight - buttonRect.bottom;
    const spaceAbove = buttonRect.top;
    const spaceRight = window.innerWidth - buttonRect.left;
    const spaceLeft = buttonRect.right;

    let top, bottom, left, right;

    // 判斷垂直
    if (spaceBelow >= dropdownHeight) {
      // 向下
      top = `${buttonRect.bottom}px`;
      bottom = "auto";
    } else if (spaceAbove >= dropdownHeight) {
      // 向上
      top = "auto";
      bottom = `${window.innerHeight - buttonRect.top}px`;
    } else {
      // Default
      top = `${buttonRect.bottom}px`;
      bottom = "auto";
    }

    // 判斷水平
    if (spaceRight >= dropdownWidth) {
      // 向右
      left = `${buttonRect.left}px`;
      right = "auto";
    } else if (spaceLeft >= dropdownWidth) {
      // 向左
      left = "auto";
      right = `${window.innerWidth - buttonRect.right}px`;
    } else {
      // Default
      left = `${buttonRect.left}px`;
      right = "auto";
    }

    return {
      minWidth: `${buttonRef.current.clientWidth}px`,
      position: "fixed",
      top: top,
      bottom: bottom,
      left: left,
      right: right,
      visibility: open ? "visible" : "hidden",
    };
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [filterable]);

  return (
    <div className="relative w-full ">
      <div
        ref={buttonRef}
        className={` h-auto min-h-[36px] flex ${
          disabled
            ? " cursor-not-allowed bg-[#dddddd]"
            : "hover:border-[2px]  hover:border-[#5d8ee5] hover:outline-none hover:bg-white bg-white hover:shadow-input-focus"
        }  ${dropdownBasicClass} `}
        onClick={handleContainerOnClick}
      >
        <div className="ml-1 h-full flex-grow flex items-center  overflow-hidden ">
          <div
            className={`w-full text-nowrap  flex flex-wrap items-center overflow-hidden gap-1  my-[5px]`}
          >
            {handleFilter()}
          </div>
          {Array.isArray(value) &&
            value.length > 0 &&
            clearable &&
            !disabled && (
              <div
                className="h-full flex items-center justify-center "
                onClick={handleRemove}
              >
                <FontAwesomeIcon
                  icon={faXmark}
                  className="text-gray-400 cursor-pointer text-sm ml-2"
                ></FontAwesomeIcon>
              </div>
            )}
        </div>
        <div className=" flex items-center justify-center mx-2">
          <FontAwesomeIcon
            icon={faAngleDown}
            className="text-gray-500 "
          ></FontAwesomeIcon>
        </div>
      </div>
      {createPortal(
        <div
          ref={dropdownRef}
          className={` bg-white z-50 shadow-md rounded  mt-[2px] border-[1px] border-solid  border-gray-300
         transition-all duration-[20ms] origin-top transform ${
           open && !disabled ? "scale-y-100" : "scale-y-0"
         }`}
          style={handleDropDownStyle()}
        >
          <div className="overflow-y-auto">
            <ul
              className="whitespace-nowrap list-none  m-0  "
              style={{ ...handleDropDownHeight(liRef, size) }}
            >
              {handleRenderOption()}
            </ul>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

DropDown.propTypes = {
  value: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
    PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    ),
  ]),
  setValue: PropTypes.func.isRequired,
  onChange: PropTypes.func,
  data: PropTypes.arrayOf(
    PropTypes.shape({
      DESC: PropTypes.oneOfType([PropTypes.string, PropTypes.number]), // DESC 可以是字符串、数字或 null
      KEY: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      icon: PropTypes.element,
    })
  ).isRequired,
  placeholder: PropTypes.string,
  size: PropTypes.number,
  multiple: PropTypes.bool,
  filterable: PropTypes.bool,
  clearable: PropTypes.bool,
  disabled: PropTypes.bool,
};

export default DropDown;
