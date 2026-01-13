import PropTypes from "prop-types";
import React, { useState, createContext } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown } from "@fortawesome/free-solid-svg-icons";
import { _doQuModal } from "../../Layout/mylib";
import { createPortal } from "react-dom";

export const QuModalContext = createContext();

/**
 * @param {*} show 控制顯示的state
 * @param {*} setShow setState
 * @param {*} title Modal Title
 * @param {*} submit 確定 function
 * @param {*} cancel 取消 function
 * @param {*} onClose 關閉事件
 * @param {*} children Modal顯示內容
 */
const QuModal = ({ show, setShow, onClose = () => {}, children }) => {
  /**
   * 關閉Modal
   */
  const closeModal = () => {
    if (onClose) {
      onClose();
    }
    setShow(false);
  };

  return createPortal(
    <div
      className={`${
        show ? "opacity-100 visible" : "opacity-0 invisible"
      } bg-[#1b1b1b8f] transition-all duration-300 z-[5]
            fixed inset-y-0 inset-x-0 flex `}
      onClick={() => closeModal()}
    >
      <div
        className={`${
          show ? "translate-y-0" : "translate-y-[-1000px]"
        } w-[90%] sm:w-[85%] md:w-[80%] lg:w-[75%] xl:w-[70%]  m-auto
            p-4 rounded-lg shadow-lg transition-all duration-[400ms]  bg-white`}
        onClick={(e) => e.stopPropagation()}
      >
        <main className="overflow-auto max-h-[calc(100vh-100px)]">
          {children !== null && React.cloneElement(children)}
        </main>
      </div>
    </div>,
    document.getElementById("root")
  );
};

const QuBtn = ({
  sender = "",
  quModalingEvent,
  quModalCallbackedEvent,
  isMultiSelect = false,
  isAutoSearch = false,
  btnElement = null,
  children,
}) => {
  const [show, setShow] = useState(false);
  const [initialValue, setInitialValue] = useState(null);
  const [quModalInitedEvent, setQuModalInitedEvent] = useState(() => {});
  const [quModalingEventObject, setQuModalingEventObject] = useState(null);
  const onClick = () => {
    const args = { sender };
    if (quModalingEvent) {
      quModalingEvent(args);
    }
    setInitialValue(args.initialValue);
    _doQuModal(sender, quModalingEvent, quModalInitedEvent, (quModalingEventObject) => {
      setQuModalingEventObject(quModalingEventObject);
      setShow(true);
    });
  };
  return (
    <>
      <QuModalContext.Provider
        value={{
          initialValue,
          show,
          setShow,
          sender,
          quModalCallbackedEvent,
          isMultiSelect,
          isAutoSearch,
          setQuModalInitedEvent,
          quModalingEventObject
        }}
      >
        {btnElement ? (
          React.cloneElement(btnElement, { onClick })
        ) : (
          <button
            type="button"
            className="bg-blue-400 h-[36px] px-3 py-2 rounded-r-[3px] ml-[-2px] border-solid border-[1px] border-black"
            onClick={onClick}
          >
            <FontAwesomeIcon
              icon={faCaretDown}
              className="text-white"
            ></FontAwesomeIcon>
          </button>
        )}

        <QuModal
          show={show}
          setShow={setShow}
          sender={sender}
          onClose={() => {}}
        >
          {show ? children : null}
        </QuModal>
      </QuModalContext.Provider>
    </>
  );
};

QuModal.propTypes = {
  show: PropTypes.bool.isRequired,
  setShow: PropTypes.any.isRequired,
  sender: PropTypes.string.isRequired,
  onClose: PropTypes.func,
  children: PropTypes.any,
};

QuBtn.propTypes = {
  sender: PropTypes.string.isRequired,
  quModalingEvent: PropTypes.func,
  quModalCallbackedEvent: PropTypes.func,
  quModalCallbackingEvent: PropTypes.func,
  isMultiSelect: PropTypes.bool,
  isAutoSearch: PropTypes.bool,
  btnElement: PropTypes.node,
  children: PropTypes.node,
};

export default QuModal;
export { QuBtn };
