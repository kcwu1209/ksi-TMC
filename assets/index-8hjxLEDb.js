import{r as l,j as e,b as m,I as x,F as g,f as w}from"./index-FTyeBUOm.js";import{f as h}from"./index-xJp9Kd2E.js";const v=e.jsx(g,{icon:w,className:"text-[#8786c0]"}),d=[],u=[];for(let s=0;s<13;s++){const a=h.location.country();d.push({DESC:a,KEY:(s+1).toString(),icon:v})}for(let s=0;s<30;s++){const a=h.animal.dog();u.push({DESC:a,KEY:(s+1).toString(),icon:null})}d.push({DESC:"中文測試",KEY:"889",icon:null});u.push({DESC:"中文測試",KEY:"889",icon:null});const C=()=>{const[s,a]=l.useState(),[n,b]=l.useState(!1),[o,y]=l.useState(!1),[p,j]=l.useState(!1),[t,f]=l.useState(),[r,T]=l.useState(""),[i,P]=l.useState("");return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"w-full mt-5",children:[e.jsxs("span",{children:["Value = ",s]}),e.jsxs("div",{className:"sm:w-full md:w-1/2  lg:w-1/3 xl:w-1/4 2xl:w-[calc(100%/5)] flex-1 ",children:["Single",e.jsx(m,{value:s,setValue:a,onChange:c=>{alert(c)},size:r?parseInt(r):0,data:d,placeholder:i,disabled:n,clearable:o,filterable:p})]}),e.jsxs("div",{className:" mt-5 ",children:[e.jsxs("span",{children:["Value = ",Array.isArray(t)?t.join(","):t]}),e.jsxs("div",{className:"sm:w-full md:w-1/2  lg:w-1/3 xl:w-1/4 2xl:w-[calc(100%/5)] flex-1 ",children:["Multiple",e.jsx(m,{value:t,setValue:f,onChange:c=>{alert(c)},size:r?parseInt(r):0,data:u,placeholder:i,multiple:!0,disabled:n,clearable:o,filterable:p})]})]}),e.jsxs("div",{className:"mt-5 flex gap-2",children:[e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",onChange:()=>b(!n)})," disabled"]}),e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",onChange:()=>y(!o)})," clearable"]}),e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",onChange:()=>j(!p)})," filterable"]})]}),e.jsxs("div",{className:"mt-2",children:[e.jsxs("label",{children:["Size  ",e.jsx(x,{value:r,setValue:T,type:"number"})]}),e.jsxs("label",{children:["placeholder  ",e.jsx(x,{value:i,setValue:P,type:"text"})]})]})]}),e.jsxs("div",{className:"mt-8 ",children:[e.jsx("h2",{children:"1.引入方式"}),e.jsx("div",{className:"text-lg ml-4 mb-4",children:'import DropDown from "../../Component/DropDown";'}),e.jsx("h2",{children:"2.元件宣告"}),e.jsx("div",{className:"text-lg ml-4 mb-4",children:"<DropDown {...DropDownProps} />"}),e.jsx("h2",{children:"3.Props"}),e.jsx("div",{className:"text-lg whitespace-pre-wrap ml-4 mb-2",children:` 
               DropDown.propTypes = {
                value: PropTypes.oneOfType([     (值) (多選為陣列)
                    PropTypes.string,
                    PropTypes.number,
                    PropTypes.arrayOf(
                        PropTypes.oneOfType([
                            PropTypes.string,
                            PropTypes.number,
                        ])
                    )
                ]),              
                setValue: PropTypes.func.isRequired,     (setState)
                onChange: PropTypes.func,                (onChange事件)
                data: PropTypes.arrayOf(                 (下拉選項陣列)
                    PropTypes.shape({
                        label: PropTypes.string.isRequired,
                        value: PropTypes.oneOfType([
                            PropTypes.string,
                            PropTypes.number
                        ]).isRequired,
                        icon: PropTypes.element,
            
                    })).isRequired,
                placeholder: PropTypes.string,       
                size: PropTypes.number,       (下拉選單一頁顯示多少選項，scroll bar)
                multiple:PropTypes.bool,      (是否多選)
                filterable:PropTypes.bool,    (是否有查詢功能)
                clearable:PropTypes.bool,     (是否有清除功能)
                disabled:PropTypes.bool       (是否禁用)
            };
                  `}),e.jsx("h2",{children:"4.使用說明"}),e.jsx("div",{className:"text-lg ml-4 mb-4 whitespace-pre-wrap",children:`1. value prop 多選時為陣列
`})]})]})};export{C as default};
