import{j as e,M as s,F as l,d as r,f as i}from"./index-FTyeBUOm.js";const o=e.jsx(l,{icon:r,className:"left mr-2"}),n=e.jsx(l,{icon:i,className:"text-[#8786c0]"}),c=()=>{const t=[{label:"option名稱111111",icon:n,url:"/Modal",function:()=>alert("test11"),type:"url"},{label:"option名稱2222",icon:n,url:"",function:()=>alert("test~~"),type:"func"},{label:"option名稱333",icon:n,url:null,function:null,type:"url"}];return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"flex flex-wrap gap-5",children:[e.jsx(s,{btntext:"Menu",icon:o,data:t}),e.jsx(s,{btntext:"Menu",icon:o,data:t,position:"right"})]}),e.jsxs("div",{className:"mt-8 ",children:[e.jsx("h2",{children:"1.引入方式"}),e.jsx("div",{className:"text-lg ml-4 mb-4",children:'import Menu from "../../Component/Menu";'}),e.jsx("h2",{children:"2.元件宣告"}),e.jsx("div",{className:"text-lg ml-4 mb-4",children:" <Menu {...MenuProps} />"}),e.jsx("h2",{children:"3.Props"}),e.jsx("div",{className:"text-lg whitespace-pre-wrap ml-4 mb-2",children:`
                Menu.propTypes = {
                    btntext: PropTypes.any,   (Menu文字)
                    icon: PropTypes.element,  (Menu Icon element)
                    position: PropTypes.oneOf(['left', 'right']), (開啟方向 預設left)
                    data: PropTypes.arrayOf(  (Menu Array of Object)
                      PropTypes.shape({
                        label: PropTypes.string.isRequired,  (顯示文字)
                        icon: PropTypes.element,             (Icon element)
                        url: PropTypes.string,               (url 路徑)
                        function: PropTypes.func,            (function)
                        type: PropTypes.oneOf(               (使用url 或是 function)
                            ['url', 'func']).isRequired    
                      })).isRequired    
                  };
                  `}),e.jsx("h2",{children:"4.使用說明"}),e.jsx("div",{className:"text-lg ml-4 mb-4 whitespace-pre-wrap",children:`1. data 需要指定 type 才能正確觸發點擊事件

data 陣列範例:
                    const items = [
                        {
                            label: "option名稱111111",
                            icon: OptionIcon,
                            url: "/Modal",
                            function: () => alert("test11"),
                            type: "url",
                        },....              
                    ]`})]})]})};export{c as default};
