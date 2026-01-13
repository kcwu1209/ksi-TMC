import React from "react";
import "../assets/css/site.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGear, faBars, faChevronUp } from "@fortawesome/free-solid-svg-icons";
import btnConfig, { KsiEnum } from "../Common/Config";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import Modal from "../Component/Modal";
import { isMobile } from "react-device-detect";
import { createPortal } from "react-dom";

const isInArray = function (a_str, a_srcFieldsArr) {
  if (a_str == null) return false;
  if (a_srcFieldsArr == null) return false;
  for (var l_str in a_srcFieldsArr) {
    if (a_srcFieldsArr[l_str].toUpperCase() == a_str.toUpperCase()) return true;
  }
  return false;
};

const isBtnShow = (
  status,
  a_btnName,
  isQuModal = false,
  btnDisableGroup = []
) => {
  if (!a_btnName) {
    return true;
  }
  var l_btnSet = [];
  if (isQuModal) {
    return true;
  }
  if (status == KsiEnum.status.insert) {
    l_btnSet = ["editpanel", "save", "savetemp", "search"];
    l_btnSet.push("goback", "first", "prior", "next", "last");
  } else if (status == KsiEnum.status.edit) {
    l_btnSet = [
      "insert",
      "editpanel",
      "copy",
      "save",
      "savetemp",
      "delete",
      "search",
      "byself",
    ];
    l_btnSet.push("goback", "first", "prior", "next", "last");
  } else if (status == KsiEnum.status.search) {
    l_btnSet = ["searchpanel"];
  } else if (status == KsiEnum.status.browse) {
    l_btnSet = ["insert", "delete", "search", "print", "batchsave"];
  }

  if (isInArray(a_btnName, l_btnSet)) {
    return !btnDisableGroup.includes(a_btnName);
  } else return false;
};

const Title = ({ children }) => {
  return (
    <div className="text-left text-[24px] mt-[15px] mb-[15px] overflow-hidden whitespace-nowrap overflow-ellipsis w-full  float-left">
      <FontAwesomeIcon icon={faGear}></FontAwesomeIcon>
      {/* <label
        className="control-label"
        style={{
          right: "50px",
          color: "#e88100",
          border: "solid 3px #e88100",
          padding: "15px 10px",
          position: "absolute",
        }}
      >
        <span style={{ fontSize: "24px" }}>測試站台</span>
      </label> */}
      {children}
    </div>
  );
};

const Container = ({ children }) => {
  return <div className="web-container flex flex-wrap px-8">{children}</div>;
};

const Button_Main = ({
  btnTypes,
  func,
  status,
  isDirty = false,
  css = "",
  btnDisableGroup,
  flag,
  progNo,
}) => {
  return !isMobile ? (
    <div
      className={`btn-section w-1/9 sm:w-1/9 md:w-1/9 lg:w-1/9 xl:w-1/11   ${css} `}
    >
      {isDirty && (
        <span className="absolute top-0 right-[2px] h-[15px] w-[15px] bg-red-500 rounded-full inline-block shadow-md transition-transform duration-200"></span>
      )}
      <button
        className={`web-btn btn-main`}
        onClick={func}
        disabled={
          flag ||
          !isBtnShow(
            status,
            btnConfig.find((x) => x.id === btnTypes).btnName,
            false,
            btnDisableGroup
          )
        }
      >
        {btnConfig.find((x) => x.id === btnTypes).icon}
        <span className="hidden md:hidden lg:inline">
          {btnConfig.find((x) => x.id === btnTypes).text}
        </span>
      </button>
    </div>
  ) : (
    <button
      className={` relative w-[54px] h-[54px] leading-[54px] rounded-full text-center mb-1 text-white  disabled:opacity-25 disabled:pointer-events-none`}
      style={{
        backgroundColor: btnConfig.find((x) => x.id === btnTypes).mobileColor,
      }}
      disabled={
        flag ||
        !isBtnShow(status, btnConfig.find((x) => x.id === btnTypes).btnName)
      }
      onClick={func}
    >
      {isDirty && (
        <span className="absolute top-0 right-[2px] h-[15px] w-[15px] bg-red-500 rounded-full inline-block shadow-md transition-transform duration-200"></span>
      )}
      {btnConfig.find((x) => x.id === btnTypes).icon}
    </button>
  );
};

const Button_Function = ({
  btnTypes,
  func,
  status,
  css = "",
  isQuModal = false,
}) => {
  return (
    isBtnShow(
      status,
      btnConfig.find((x) => x.id === btnTypes).btnName,
      isQuModal
    ) && (
      <div
        className={`btn-section w-1/9 sm:w-1/9 md:w-1/9 lg:w-1/9 xl:w-1/11 ${css} `}
      >
        <button className={`web-btn btn-function`} onClick={func}>
          {btnConfig.find((x) => x.id === btnTypes).icon}
          <span className="hidden md:hidden lg:inline">
            {btnConfig.find((x) => x.id === btnTypes).text}
          </span>
        </button>
      </div>
    )
  );
};

const Button_Export = ({ btnTypes, func = () => {}, css = "" }) => {
  return (
    <div className={`btn-section w-[110px] ${css} `}>
      <button className={`web-btn btn-main`} onClick={func}>
        {btnConfig.find((x) => x.id === btnTypes).icon}
        <span>{btnConfig.find((x) => x.id === btnTypes).text}</span>
      </button>
    </div>
  );
};

const ExportButtonGroup = ({
  btnTypes = [],
  btnEvents = {},
  closeModalFunction = () => {},
}) => {
  return (
    <>
      {btnTypes.includes(12) ? (
        <Button_Export
          key={12}
          btnTypes={12}
          func={() => {
            closeModalFunction();
            btnEvents.doExpXls();
          }}
        ></Button_Export>
      ) : null}
      {btnTypes.includes(13) ? (
        <Button_Export
          key={13}
          btnTypes={13}
          func={() => btnEvents.doExportODS()}
        ></Button_Export>
      ) : null}
      {btnTypes.includes(15) ? (
        <>
          <Button_Export
            key={15}
            btnTypes={15}
            func={() => btnEvents.doPrint("PREVIEW")}
          ></Button_Export>
          <Button_Export
            key={16}
            btnTypes={16}
            func={() => btnEvents.doPrint("PDF")}
          ></Button_Export>
        </>
      ) : null}
    </>
  );
};

/**
 * status = KsiEnum.status
 * @param {{btnTypes:Array}} param0
 * @returns
 */
const ButtonGroup = ({
  btnTypes = [],
  btnEvents = {},
  status,
  isDirty = false,
  isDirtyMaster = false,
  rightNavBtn = null,
  leftNavBtn = null,
  layoutType = "M",
  isMultiSelect = false,
  isQuModal = false,
  btnDisableGroup = [],
  isDirtyManual = false,
  flag,
  progNo,
}) => {
  const [mobileBarShow, setMobileBarShow] = useState(false);
  const [ImportModal, setImportModal] = useState(false);
  const renderDefaultLeftBtn = () => {
    if (!Array.isArray(btnTypes)) return null;

    let dom = [];
    if (btnTypes.includes(11)) {
      //查詢
      dom.push(
        <Button_Main
          key={11}
          btnTypes={11}
          status={status}
          func={() => btnEvents.doShowSearchModal()}
          btnDisableGroup={btnDisableGroup}
        ></Button_Main>
      );
    }
    if (btnTypes.includes(5) && layoutType !== "Q") {
      //新增
      dom.push(
        <Button_Main
          key={5}
          btnTypes={5}
          status={status}
          func={() => btnEvents.doInsert()}
          btnDisableGroup={btnDisableGroup}
          flag={flag}
          progNo={progNo}
        ></Button_Main>
      );
    }
    if (btnTypes.includes(9) && layoutType !== "Q") {
      //存檔
      dom.push(
        <Button_Main
          key={9}
          btnTypes={9}
          status={status}
          isDirty={isDirty || isDirtyManual}
          func={() => btnEvents.doSave()}
          btnDisableGroup={btnDisableGroup}
          flag={flag}
          progNo={progNo}
        ></Button_Main>
      );
    }
    if (btnTypes.includes(25) && layoutType === "M") {
      // 批次存檔
      dom.push(
        <Button_Main
          key={25}
          btnTypes={25}
          status={status}
          isDirty={isDirtyMaster || isDirtyManual}
          css="w-1/4 sm:w-1/4 md:w-1/4 lg:w-1/4 xl:w-1/6"
          func={() => btnEvents.doBatchSave()}
          btnDisableGroup={btnDisableGroup}
        ></Button_Main>
      );
    }
    if (btnTypes.includes(6) && layoutType !== "Q") {
      //複製
      dom.push(
        <Button_Main
          key={6}
          btnTypes={6}
          status={status}
          func={() => btnEvents.doCopy()}
          btnDisableGroup={btnDisableGroup}
          flag={flag}
          progNo={progNo}
        ></Button_Main>
      );
    }
    if (btnTypes.includes(8) && layoutType !== "Q") {
      //刪除
      dom.push(
        <Button_Main
          key={8}
          btnTypes={8}
          status={status}
          func={() => btnEvents.doDelete()}
          btnDisableGroup={btnDisableGroup}
          flag={flag}
          progNo={progNo}
        ></Button_Main>
      );
    }

    //新增單獨匯出按鈕
    if (btnTypes.includes(20)) {
      dom.push(
        <Button_Export
          key={20}
          btnTypes={20}
          func={() => {
            btnEvents.doExpXls();
          }}
        ></Button_Export>
      );
    }

    if (btnTypes.includes(999)) {
      dom.push(
        <Button_Main
          key={999}
          btnTypes={999}
          status={status}
          func={() => {
            btnEvents.doShowPrintOption();
          }}
        ></Button_Main>
      );
    }

    if (isMobile) {
      dom = dom.reverse();
    }

    return dom;
  };

  const renderGoBackClose = () => {
    let dom = [];
    if (!Array.isArray(btnTypes) || layoutType === "Q" || layoutType === "MS") {
      if (isQuModal) {
        if (isMultiSelect) {
          dom.push(
            <Button_Function
              key={998}
              css="ml-auto"
              btnTypes={998}
              status={status}
              isQuModal
              func={() => {
                btnEvents.doGetMultiRow();
              }}
            ></Button_Function>
          );
        }
        dom.push(
          <Button_Function
            key={22}
            css={`
              ${isMultiSelect ? "" : "ml-auto"}
            `}
            btnTypes={22}
            status={status}
            isQuModal
            func={() => {
              btnEvents.doCloseQuModal();
            }}
          ></Button_Function>
        );
        return dom;
      }
      return null;
    }

    if (btnTypes.includes(4)) {
      //返回
      dom.push(
        <Button_Function
          key={4}
          css="ml-auto"
          btnTypes={4}
          status={status}
          func={() => btnEvents.goBack()}
        ></Button_Function>
      );
    }
    if (btnTypes.includes(22)) {
      //離開
      dom.push(
        <Button_Function
          key={22}
          css="ml-auto"
          btnTypes={22}
          status={status}
          func={() => btnEvents.doModalClose()}
        ></Button_Function>
      );
    }

    return dom;
  };

  const renderAppItems = () => {
    if (!Array.isArray(btnTypes) || layoutType === "MS" || layoutType === "Q")
      return null;

    let dom = [];

    if (btnTypes.includes(0)) {
      //第一筆
      dom.push(
        <Button_Function
          key={0}
          btnTypes={0}
          status={status}
          func={() => btnEvents.doGoFirst()}
        ></Button_Function>
      );
    }
    if (btnTypes.includes(1)) {
      //上一筆
      dom.push(
        <Button_Function
          key={1}
          btnTypes={1}
          status={status}
          func={() => btnEvents.doGoPrior()}
        ></Button_Function>
      );
    }

    if (btnTypes.includes(2)) {
      //下一筆
      dom.push(
        <Button_Function
          key={2}
          btnTypes={2}
          status={status}
          func={() => btnEvents.doGoNext()}
          css="ml-auto"
        ></Button_Function>
      );
    }
    if (btnTypes.includes(3)) {
      //最後一筆
      dom.push(
        <Button_Function
          key={3}
          btnTypes={3}
          status={status}
          func={() => btnEvents.doGoLast()}
        ></Button_Function>
      );
    }
    return dom;
  };

  return (
    <>
      <div className="flex flex-wrap w-full" id="appFunction">
        {leftNavBtn}
        {!isMobile ? (
          <>
            {renderDefaultLeftBtn()}
            {ScrollToTopButton()}
          </>
        ) : (
          <>
            <button
              className=" z-50 w-[60px] h-[60px] leading-[60px] rounded-full text-center bg-[#512DA8] fixed right-[22px] bottom-[25px] mt-1"
              onClick={() => setMobileBarShow(!mobileBarShow)}
            >
              <FontAwesomeIcon
                icon={faBars}
                className=" text-white"
              ></FontAwesomeIcon>
            </button>
            {MobileScrollToTopButton(mobileBarShow)}
            <div
              className={`z-50 absolute right-[20px] bottom-[90px] flex flex-col flex-wrap w-[60px] duration-300 transform origin-bottom ${
                mobileBarShow ? "scale-100" : "scale-0 "
              }`}
            >
              {renderDefaultLeftBtn()}
            </div>
          </>
        )}
        {rightNavBtn}

        {renderGoBackClose()}
      </div>

      <div className="flex flex-wrap w-full" id="appItemControl">
        {renderAppItems()}
      </div>
    </>
  );
};

const MobileScrollToTopButton = (mobileBarShow) => {
  const [isVisible, setIsVisible] = useState(false);
  const outlet = document.getElementById("Outlet");

  useEffect(() => {
    outlet.addEventListener("scroll", handleScroll);
    return () => {
      outlet.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleScroll = () => {
    const scrollTop = outlet.scrollTop;
    setIsVisible(scrollTop > 100);
  };

  const scrollToTop = () => {
    outlet.scrollTo(0, 0);
  };

  return (
    <div>
      <button
        className={` ${
          isVisible && !mobileBarShow ? "scale-100" : "scale-0"
        } duration-300 transform
            z-50 bg-[#409eff]  w-[54px] h-[54px] leading-[54px] rounded-full text-center mb-1 text-white  fixed right-[26px] bottom-[85px] `}
        onClick={scrollToTop}
      >
        <FontAwesomeIcon icon={faChevronUp}></FontAwesomeIcon>
      </button>
    </div>
  );
};

const ScrollToTopButton = (mobileBarShow) => {
  const [isVisible, setIsVisible] = useState(false);
  const outlet = document.getElementById("Outlet");

  useEffect(() => {
    outlet.addEventListener("scroll", handleScroll);
    return () => {
      outlet.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleScroll = () => {
    const scrollTop = outlet.scrollTop;
    setIsVisible(scrollTop > 100);
  };

  const scrollToTop = () => {
    outlet.scrollTo(0, 0);
  };

  return (
    <div>
      <button
        className={` ${
          isVisible && !mobileBarShow ? "scale-100" : "scale-0"
        } duration-300 transform  rounded-[5px]
            z-50 bg-[#0000004d] text-white  w-[40px] h-[40px] leading-[20px] text-center mb-1   fixed right-[20px] bottom-[15px] `}
        onClick={scrollToTop}
      >
        <FontAwesomeIcon icon={faChevronUp}></FontAwesomeIcon>
      </button>
    </div>
  );
};

const PartialLayout = ({}) => {
  return <></>;
};

const partialPanelPrint = ({ children }) => {
  return <>{children}</>;
};

const partialPrintRightBtn = ({ children }) => {
  return <>{children}</>;
};

/**
 * 列印 Modal 內容區塊
 */
PartialLayout.partialPanelPrint = partialPanelPrint;
/**
 * 列印 Modal Footer 預設按鈕右側區塊
 */
PartialLayout.partialPrintRightBtn = partialPrintRightBtn;

/**
 * 列印 Modal 物件
 */
const PrintModal = ({ propsModal, childrenParent, btnTypes, btnEvents }) => {
  const defaultPropsModal = {
    className: "mt-[8%]",
    title: "列印",
    submit: () => {
      return true;
    },
    cancel: () => {
      return true;
    },
  };

  return (
    <>
      <Modal {...defaultPropsModal} {...propsModal}>
        {React.Children.toArray(childrenParent).find(
          (child) => child.type.name === PartialLayout.partialPanelPrint.name
        )}
        <Modal.panelFooter>
          <div className="flex flex-wrap whitespace-nowrap">
            <ExportButtonGroup
              btnTypes={btnTypes}
              btnEvents={btnEvents}
              closeModalFunction={() => {
                propsModal.setShow(false);
              }}
            ></ExportButtonGroup>
            {React.Children.toArray(childrenParent).find(
              (child) =>
                child.type.name === PartialLayout.partialPrintRightBtn.name
            )}
          </div>
        </Modal.panelFooter>
      </Modal>
    </>
  );
};

Title.propTypes = {
  children: PropTypes.any,
};

Container.propTypes = {
  children: PropTypes.any,
};

Button_Main.propTypes = {
  btnTypes: PropTypes.any,
  status: PropTypes.number,
  isDirty: PropTypes.any,
  func: PropTypes.func,
  css: PropTypes.string,
  flag: PropTypes.string,
  progNo: PropTypes.string,
};

Button_Function.propTypes = {
  btnTypes: PropTypes.any,
  status: PropTypes.number,
  func: PropTypes.func,
  css: PropTypes.string,
};

Button_Export.propTypes = {
  func: PropTypes.func.isRequired,
  css: PropTypes.string,
  btnTypes: PropTypes.number.isRequired,
};

ExportButtonGroup.propTypes = {
  btnTypes: PropTypes.array.isRequired,
  btnEvents: PropTypes.object.isRequired,
  closeModalFunction: PropTypes.func,
};

ButtonGroup.propTypes = {
  btnTypes: PropTypes.array,
  btnEvents: PropTypes.object.isRequired,
  status: PropTypes.number,
  isDirty: PropTypes.any,
  isDirtyMaster: PropTypes.any,
  rightNavBtn: PropTypes.element,
  leftNavBtn: PropTypes.element,
  layoutType: PropTypes.string,
  isMultiSelect: PropTypes.bool,
  isQuModal: PropTypes.bool,
  btnDisableGroup: PropTypes.array,
  isDirtyManual: PropTypes.bool,
  flag: PropTypes.string,
  progNo: PropTypes.string,
};

PrintModal.propTypes = {
  btnTypes: PropTypes.array.isRequired,
  btnEvents: PropTypes.object.isRequired,
  childrenParent: PropTypes.any,
  propsModal: PropTypes.object.isRequired,
};

export {
  Container,
  Title,
  ButtonGroup,
  ExportButtonGroup,
  PartialLayout,
  PrintModal,
};
