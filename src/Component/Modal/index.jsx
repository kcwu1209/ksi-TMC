import React from "react";
import PropTypes from "prop-types";
import { createPortal } from "react-dom";

/**
 *
 * @param {*} show 控制顯示的state
 * @param {*} setShow setState
 * @param {*} title Modal Title
 * @param {*} submit 確定 function
 * @param {*} cancel 取消 function
 * @param {*} onClose 關閉事件
 * @param {*} children Modal顯示內容
 */
const Modal = ({
  show,
  setShow,
  title,
  submit,
  cancel,
  onClose,
  className = "",
  children,
  hiddenHeader = false,
  hiddenFooter = false,
  sameLayer = false,
}) => {
  /**
   * 關閉Modal
   */
  const closeModal = () => {
    if (onClose) {
      onClose();
    }
    setShow(false);
  };

  /**
   * 取消點擊
   */
  const handleOnCancelClick = () => {
    if (cancel && cancel()) {
      closeModal();
    }
  };

  /**
   * 確定點擊
   */
  const handleOnConfirmClick = () => {
    if (submit && submit()) {
      closeModal();
    }
  };

  /**
  * 渲染 Modal Footer 區塊
  * @returns React element
  */
  const renderPanelFooter = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === Modal.panelFooter.name
    );
  };

  const renderMain = () => {
    return React.Children.toArray(children).filter(
      (child) => child.type.name !== Modal.panelFooter.name
    );
  }


  return <>

    {sameLayer ? (
      <div
        className={`${show ? "opacity-100 visible" : "opacity-0 invisible"
          } bg-[#1b1b1b8f] transition-all duration-300 z-[5]
            fixed inset-y-0 inset-x-0 flex overflow-auto `}
        onClick={() => closeModal()}
      >
        <div
          className={`${show ? "translate-y-0" : "translate-y-[-1000px]"
            } w-auto min-w-[300px]  m-auto
            md:max-w-[80%] 2xl:max-w-[75%] p-4 rounded-lg shadow-lg transition-all duration-[400ms]  bg-white ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          {!hiddenHeader && (
            <header className="relative border-b-2 border-solid border-gray-300 pb-3">
              <h2 className="text-center">{title}</h2>
              <button
                className="modal-svg-delete-background absolute top-0 right-0 box-content w-4 h-4 p-1 text-black opacity-50 bg-transparent border-0 rounded-sm"
                onClick={() => closeModal()}
                style={{
                  background: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23000'%3e%3cpath d='M.293.293a1 1 0 011.414 0L8 6.586 14.293.293a1 1 0 111.414 1.414L9.414 8l6.293 6.293a1 1 0 01-1.414 1.414L8 9.414l-6.293 6.293a1 1 0 01-1.414-1.414L6.586 8 .293 1.707a1 1 0 010-1.414z'/%3e%3c/svg%3e")`,
                  backgroundPosition: "center",
                  backgroundSize: "1em auto",
                  backgroundRepeat: "no-repeat",
                }}
              ></button>
            </header>
          )}
          <main className="border-b-2 border-gray-300 py-5">{renderMain()}</main>
          {!hiddenFooter && (
            <footer className="py-4 pb-0 flex justify-center gap-2">
              {renderPanelFooter() || (<>
                <button
                  className="bg-[#1f6650] text-white font-bold py-2 px-4 rounded"
                  onClick={handleOnConfirmClick}
                >
                  確定
                </button>
                <button
                  className="bg-gray-500 text-white font-bold py-2 px-4 rounded"
                  onClick={handleOnCancelClick}
                >
                  取消
                </button>
              </>)}
            </footer>
          )}
        </div>
      </div>) : createPortal(<div
        className={`${show ? "opacity-100 visible" : "opacity-0 invisible"
          } bg-[#1b1b1b8f] transition-all duration-300 z-[5]
            fixed inset-y-0 inset-x-0 flex overflow-auto `}
        onClick={() => closeModal()}
      >
        <div
          className={`${show ? "translate-y-0" : "translate-y-[-1000px]"
            } w-auto min-w-[300px]  m-auto
            md:max-w-[80%] 2xl:max-w-[75%] p-4 rounded-lg shadow-lg transition-all duration-[400ms]  bg-white ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          {!hiddenHeader && (
            <header className="relative border-b-2 border-solid border-gray-300 pb-3">
              <h2 className="text-center">{title}</h2>
              <button
                className="modal-svg-delete-background absolute top-0 right-0 box-content w-4 h-4 p-1 text-black opacity-50 bg-transparent border-0 rounded-sm"
                onClick={() => closeModal()}
                style={{
                  background: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23000'%3e%3cpath d='M.293.293a1 1 0 011.414 0L8 6.586 14.293.293a1 1 0 111.414 1.414L9.414 8l6.293 6.293a1 1 0 01-1.414 1.414L8 9.414l-6.293 6.293a1 1 0 01-1.414-1.414L6.586 8 .293 1.707a1 1 0 010-1.414z'/%3e%3c/svg%3e")`,
                  backgroundPosition: "center",
                  backgroundSize: "1em auto",
                  backgroundRepeat: "no-repeat",
                }}
              ></button>
            </header>
          )}
          <main className="border-b-2 border-gray-300 py-5">{renderMain()}</main>
          {!hiddenFooter && (
            <footer className="py-4 pb-0 flex justify-center gap-2">
              {renderPanelFooter() || (<>
                <button
                  className="bg-[#1f6650] text-white font-bold py-2 px-4 rounded"
                  onClick={handleOnConfirmClick}
                >
                  確定
                </button>
                <button
                  className="bg-gray-500 text-white font-bold py-2 px-4 rounded"
                  onClick={handleOnCancelClick}
                >
                  取消
                </button>
              </>)}
            </footer>
          )}
        </div>
      </div>, document.getElementById("root"))}



  </>
};

const panelFooter = ({ children }) => {
  return <>{children}</>;
};

Modal.panelFooter = panelFooter;

Modal.propTypes = {
  title: PropTypes.any,
  show: PropTypes.bool.isRequired,
  setShow: PropTypes.any.isRequired,
  submit: PropTypes.func,
  cancel: PropTypes.func,
  onClose: PropTypes.func,
  className: PropTypes.string,
  hiddenHeader: PropTypes.bool,
  hiddenFooter: PropTypes.bool,
  sameLayer: PropTypes.bool,
};
export default Modal;
