import React, { useState } from "react";
import PropTypes from "prop-types";

/**
 * 
 * @param {*} item tab 內容陣列
 * @param {*} duplicate 是否有複製功能

 */
const Tab = ({ item, duplicate = false, tabIndex, setTabIndex }) => {
  const [items, setItems] = useState(item);
  //const [IndexState, setIndexState] = useState(index ? index : 0);

  /**
   * Tab Active 顏色
   * @param {number} index
   * @returns className
   */
  const isTabActive = (index) => {
    return tabIndex === index
      ? "!bg-amber-100 rounded-t-md font-semibold p-2 text-lg hover:bg-slate-300"
      : "bg-white rounded-t-md font-semibold p-2 text-lg hover:bg-slate-300";
  };

  /**
   * panel 顯示or隱藏
   * @param {number} index
   * @returns className
   */
  const isPanelActive = (index) => {
    return tabIndex === index ? "" : "hidden";
  };

  /**
   * 頁籤點擊 切換Tab
   * @param {number} index
   */
  const handleTabOnClick = (index) => {
    if (index < items.length) {
      setTabIndex(index);
    }
  };

  /**
   * 複製tab
   * @param {number} index
   * @returns
   */
  const handleTabOnAdd = (index) => {
    if (!items || !items[index] || !duplicate) {
      return;
    }
    let newTab = Object.assign({}, items[index]);

    //預設複製出來的可被刪除
    newTab.deletable = true;
    setItems([...items, newTab]);
  };

  /**
   * 刪除tab
   * @param {number} index
   * @returns
   */
  const handleTableOnDelete = (index) => {
    if (!items || !items[index]) {
      return;
    }
    items.splice(index, 1);
    setItems([...items]);
  };

  return (
    <div className="">
      <ul className="flex flex-wrap items-center text-base list-none p-0 m-0">
        {items.map((item, index) => {
          return (
            <li
              key={index}
              className={`flex justify-center items-center relative cursor-pointer p-2 text-lg 
                    rounded-t-[3px] border-[1px] border-amber-100 border-b-0 hover:bg-gray-200
                    ${isTabActive(index)}`}
              onClick={() => handleTabOnClick(index)}
            >
              {item.title}

              {item.deletable && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  className="ml-1"
                  onClick={(e) => {
                    handleTableOnDelete(index);
                  }}
                >
                  <path
                    fill="#888"
                    d="M18.37 5.63c-.39-.39-1.02-.39-1.41 0L12 10.59 7.04 5.63c-.39-.39-1.02-.39-1.41 0s-.39 1.02 0 1.41L10.59 12l-4.96 4.96c-.39.39-.39 1.02 0 1.41s1.02.39 1.41 0L12 13.41l4.96 4.96c.39.39 1.02.39 1.41 0 .39-.39.39-1.02 0-1.41L13.41 12l4.96-4.96c.39-.39.39-1.02 0-1.41z"
                  />
                </svg>
              )}
            </li>
          );
        })}
        {duplicate && (
          <li
            className={`flex justify-center items-center relative cursor-pointer p-2 text-lg 
                    rounded-t-[3px] mr-[2px] border-[1px] border-b-0 border-amber-100 bg-white`}
            onClick={() => handleTabOnAdd(tabIndex)}
          >
            +
          </li>
        )}
      </ul>
      <div
        className={`p-5 border-[2px] rounded-sm bg-amber-100 border-amber-100 min-h-40 `}
      >
        {items.map((item, index) => {
          return (
            <div key={index} className={`${isPanelActive(index)}`}>
              {item.children}
            </div>
          );
        })}
      </div>
    </div>
  );
};

Tab.propTypes = {
  item: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      children: PropTypes.any,
      deletable: PropTypes.bool,
    })
  ),
  duplicate: PropTypes.bool,
  tabIndex: PropTypes.number,
  setTabIndex: PropTypes.func,
};

export default Tab;
