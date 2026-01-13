import{r as a,j as e,c as x,C as f}from"./index-FTyeBUOm.js";import{f as j}from"./index-xJp9Kd2E.js";const n=[];for(let s=0;s<5;s++){const o=j.person.fullName();n.push({text:o,value:s,disabled:!1,selected:!1})}const w=()=>{const[s,o]=a.useState([...n]),[c,r]=a.useState(!1),i=()=>!!confirm(`你選了 ${s.filter(t=>t.selected==!0).map(t=>t.value).join(",")}  確認後關閉?`),d=()=>(confirm("要清除選擇?")&&o(s.map(t=>(t.selected=!1,t))),!0),p=()=>{alert("開啟前事件")},m=()=>{alert("關閉事件")},u=()=>{p(),r(!0)},h={title:"測試1",show:c,setShow:r,submit:i,cancel:d,onClose:m};return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"flex flex-wrap",children:[e.jsx("button",{className:"bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-2",onClick:u,children:"點Click"}),e.jsxs(x,{...h,children:[e.jsx(f,{items:s,onSetItems:o}),e.jsxs("div",{className:"mt-1",children:["當下的值:",s.filter(l=>l.selected==!0).map(l=>l.value).join(",")]})]})]}),e.jsxs("div",{className:"mt-8 ",children:[e.jsx("h2",{children:"1.引入方式"}),e.jsx("div",{className:"text-lg ml-4 mb-4",children:'import Modal from "../../Component/Modal"'}),e.jsx("h2",{children:"2.元件宣告"}),e.jsx("div",{className:"text-lg ml-4 mb-4",children:"<Modal {...ModalProps} > {children} </Modal>"}),e.jsx("h2",{children:"3.Props"}),e.jsx("div",{className:"text-lg whitespace-pre-wrap ml-4 mb-2",children:`
                Modal.propTypes = {
                    title: PropTypes.any, (Modal 標頭)
                    show:PropTypes.bool.isRequired, (控制Modal顯示的State)
                    setShow:PropTypes.any.isRequired,
                    submit: PropTypes.func, (Modal內確定按鈕點擊後function)
                    cancel: PropTypes.func, (Modal內取消按鈕點擊後function)
                    onClose: PropTypes.func, (關閉時觸發的function)
                }
                  `}),e.jsx("h2",{children:"4.使用說明"}),e.jsx("div",{className:"text-lg ml-4 mb-4 whitespace-pre-wrap",children:`1. prop show (布林值) 控制Modal開啟關閉
2. Modal開啟方式 =>  setShow(true);
3. prop  submit&cancel 方法 需要return 布林值 控制方法結束後是否關閉Modal (true -> 關閉 false->不關閉)
`})]})]})};export{w as default};
