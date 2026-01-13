import { useState, useRef } from "react";
import Modal from "../../Component/Modal";
import CheckboxGroup from "../../Component/Checkbox";
import { faker } from "@faker-js/faker";

const items1 = [];
for (let i = 0; i < 5; i++) {
  const name = faker.person.fullName();
  items1.push({
    text: name,
    value: i,
    disabled: false,
    selected: false,
  });
}

const Index = () => {
  const [basicItems, setBasicItems] = useState([...items1]);
  const [show, setShow] = useState(false);

  const Submit = () => {
    let close = confirm(
      `你選了 ${basicItems
        .filter((x) => x.selected == true)
        .map((x) => x.value)
        .join(",")}  確認後關閉?`
    );
    if (close) {
      return true;
    }

    return false;
  };

  const Cancel = () => {
    let clear = confirm("要清除選擇?");
    if (clear) {
      setBasicItems(
        basicItems.map((x) => {
          x.selected = false;
          return x;
        })
      );
    }

    return true;
  };

  const OnOpen = () => {
    alert("開啟前事件");
  };

  const OnClose = () => {
    alert("關閉事件");
  };

  const openFunction = () => {
    OnOpen();
    setShow(true);
  };

  const ModalProps = {
    title: "測試1",
    show: show,
    setShow: setShow,
    submit: Submit,
    cancel: Cancel,
    onClose: OnClose,
  };

  return (
    <>
      <div className="flex flex-wrap">
        <button
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-2"
          onClick={openFunction}
        >
          點Click
        </button>
        <Modal {...ModalProps}>
          <CheckboxGroup items={basicItems} onSetItems={setBasicItems} />
          <div className="mt-1">
            當下的值:
            {basicItems
              .filter((x) => x.selected == true)
              .map((x) => x.value)
              .join(",")}
          </div>
        </Modal>
      </div>

      <div className="mt-8 ">
        <h2>1.引入方式</h2>
        <div className="text-lg ml-4 mb-4">
          import Modal from "../../Component/Modal"
        </div>

        <h2>2.元件宣告</h2>
        <div className="text-lg ml-4 mb-4">
          {"<Modal {...ModalProps} > {children} </Modal>"}
        </div>

        <h2>3.Props</h2>

        <div className="text-lg whitespace-pre-wrap ml-4 mb-2">
          {`
                Modal.propTypes = {
                    title: PropTypes.any, (Modal 標頭)
                    show:PropTypes.bool.isRequired, (控制Modal顯示的State)
                    setShow:PropTypes.any.isRequired,
                    submit: PropTypes.func, (Modal內確定按鈕點擊後function)
                    cancel: PropTypes.func, (Modal內取消按鈕點擊後function)
                    onClose: PropTypes.func, (關閉時觸發的function)
                }
                  `}
        </div>

        <h2>4.使用說明</h2>
        <div className="text-lg ml-4 mb-4 whitespace-pre-wrap">
          {`1. prop show (布林值) 控制Modal開啟關閉
2. Modal開啟方式 =>  setShow(true);
3. prop  submit&cancel 方法 需要return 布林值 控制方法結束後是否關閉Modal (true -> 關閉 false->不關閉)
`}
        </div>
      </div>
    </>
  );
};

export default Index;
