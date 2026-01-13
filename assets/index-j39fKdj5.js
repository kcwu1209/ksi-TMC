import{r as s,j as e,m as c,I as u,B as j,E,G as g}from"./index-FTyeBUOm.js";const I=()=>{const[r,P]=s.useState("20240518"),[n,f]=s.useState("1130518"),[i,v]=s.useState(""),[d,T]=s.useState(""),[m,b]=s.useState(["",""]),[o,N]=s.useState(["",""]),[a,k]=s.useState(!1),[l,D]=s.useState(!1),[w,V]=s.useState(""),[x,S]=s.useState(""),[p,R]=s.useState(""),[h,C]=s.useState(""),[y,O]=s.useState("");return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"w-full",children:[e.jsxs("div",{className:"flex flex-wrap gap-1 items-center",children:[e.jsx("h3",{className:"w-full",children:"DatePicker 西元"}),e.jsxs("div",{className:" sm:w-1/3 md:w-1/6  lg:w-1/6  xl:w-1/6 2xl:w-[calc(100%/8)] ",children:[e.jsx("label",{className:"block",children:"起始  "}),e.jsx(c,{value:r,setValue:P,max:i,placeholder:"起始時間",readonly:a,disabled:l,onChange:t=>console.log(t)})]}),e.jsxs("div",{className:" sm:w-1/3 md:w-1/6  lg:w-1/6  xl:w-1/6 2xl:w-[calc(100%/8)] ",children:[e.jsx("label",{className:"block",children:"結束"}),e.jsx(c,{value:i,setValue:v,min:r,placeholder:"結束時間",readonly:a,disabled:l})]}),e.jsxs("span",{children:["Value =  ",r," ~ ",i]})]}),e.jsxs("div",{className:"flex flex-wrap gap-1 items-center",children:[e.jsx("h3",{className:"w-full",children:"DatePicker tw"}),e.jsxs("div",{className:" sm:w-1/3 md:w-1/6  lg:w-1/6  xl:w-1/6 2xl:w-[calc(100%/8)] ",children:[e.jsx("label",{className:"block",children:"起始"}),e.jsx(c,{value:n,setValue:f,placeholder:"起始時間",locale:"tw",max:d,disabled:l})]}),e.jsxs("div",{className:" sm:w-1/3 md:w-1/6  lg:w-1/6  xl:w-1/6 2xl:w-[calc(100%/8)] ",children:[e.jsx("label",{className:"block",children:"結束"}),e.jsx(c,{value:d,setValue:T,min:n,placeholder:"結束時間",readonly:a,disabled:l,locale:"tw"})]}),e.jsxs("span",{children:["Value =  ",n," ~ ",d]})]}),e.jsxs("div",{className:"mt-5 flex flex-wrap items-center",children:[e.jsx("h3",{className:"w-full",children:" DateRangePicker"}),e.jsxs("div",{className:"w-full flex flex-wrap",children:[e.jsxs("label",{children:["min",e.jsx(u,{value:x,setValue:S,type:"text"})]}),e.jsxs("label",{children:["max",e.jsx(u,{value:p,setValue:R,type:"text"})]})]}),e.jsx("div",{className:" sm:w-full md:w-1/2  lg:w-1/2  xl:w-1/3 2xl:w-[calc(100%/6)] mt-1",children:e.jsx(j,{value:m,setValue:b,placeholder:"yyyy/mm/dd ~ yyyy/mm/dd",readonly:a,disabled:l,min:x,max:p,onChange:t=>{alert(t)}})}),e.jsxs("span",{children:["Value = ",m[0]," ~ ",m[1]," "]})]}),e.jsxs("div",{className:"mt-5 flex flex-wrap items-center",children:[e.jsx("h3",{className:"w-full",children:" DateRangePicker TW"}),e.jsx("div",{className:" sm:w-full md:w-1/2  lg:w-1/2  xl:w-1/3 2xl:w-[calc(100%/6)] mt-1",children:e.jsx(j,{value:o,setValue:N,placeholder:"yyyy/mm/dd ~ yyyy/mm/dd",readonly:a,disabled:l,min:x,max:p,onChange:t=>{alert(t)},locale:"tw"})}),e.jsxs("span",{children:["Value = ",o[0]," ~ ",o[1]," "]})]}),e.jsxs("div",{className:"flex flex-wrap gap-1 mt-3 items-center",children:[e.jsx("h3",{className:"w-full",children:"TimePicker"}),e.jsx("div",{className:" sm:w-1/3 md:w-1/6  lg:w-1/6  xl:w-1/6 2xl:w-[calc(100%/8)] ",children:e.jsx(E,{value:w,setValue:V,readonly:a,disabled:l,placeholder:"時間",onChange:t=>alert(t)})}),e.jsxs("span",{children:["Value = ",w]})]}),e.jsxs("div",{className:"flex flex-wrap gap-1 mt-3 items-center",children:[e.jsx("h3",{className:"w-full",children:"DateTimePicker"}),e.jsxs("div",{className:" w-full sm:w-1/2 md:w-1/5  lg:w-1/4  xl:w-1/6 2xl:w-[calc(100%/8)] ",children:[e.jsx("label",{className:"block",children:"起始  "}),e.jsx(g,{value:h,setValue:C,readonly:a,disabled:l,max:y})]}),e.jsxs("div",{className:" w-full  sm:w-1/2 md:w-1/5  lg:w-1/4  xl:w-1/6 2xl:w-[calc(100%/8)] ",children:[e.jsx("label",{className:"block",children:"結束  "}),e.jsx(g,{value:y,setValue:O,readonly:a,disabled:l,min:h})]}),e.jsxs("span",{children:["Value = ",h," ~ ",y]})]}),e.jsxs("div",{className:"mt-5 flex gap-2",children:[e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",onChange:()=>k(!a)})," readOnly"]}),e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",onChange:()=>D(!l)})," disabled"]})]})]}),e.jsxs("div",{children:[e.jsx("h2",{children:"1.引入方式"}),e.jsx("div",{className:"text-lg ml-4 mb-4",children:'import { DatePicker, TimePicker, DateRangePicker } from "../../Component/Calendar";'}),e.jsx("h2",{children:"2.元件宣告"}),e.jsx("div",{className:"text-lg ml-4 mb-4 whitespace-pre-wrap",children:`1. <DatePicker {...Props} />
2. <DateRangePicker {...Props} />
3. <TimePicker {...Props} />
          `}),e.jsx("h2",{children:"3.Props"}),e.jsx("div",{className:"text-lg whitespace-pre-wrap ml-4 mb-2",children:` 
1.DatePicker
DatePicker.propTypes = {
    value: PropTypes.string,            (值 格式 yyyy-dd-dd)
    setValue: PropTypes.func.isRequired (setState)
    onChange: PropTypes.func,           (onChange事件)
    min: PropTypes.string,              (最小日期 格式 yyyy-mm-dd)
    max: PropTypes.string,              (最大日期 格式 yyyy-mm-dd)
    placeholder: PropTypes.string,      (placeholder)
    locale: PropTypes.oneOf(['tw']),    ('tw' = 民國年)
    readonly: PropTypes.bool,           (是否唯獨)
    disabled: PropTypes.bool            (是否禁用)
};

2.DateRangePicker
DateRangePicker.propTypes = {
    value: PropTypes.arrayOf(PropTypes.string), (值 長度2的陣列  ['2024-03-03','2024-08-08'])
    setValue: PropTypes.func.isRequired         (setState)
    onChange: PropTypes.func,                   (onChange事件)
    min: PropTypes.string,                      (最小日期 格式 yyyy-mm-dd)
    max: PropTypes.string,                      (最大日期 格式 yyyy-mm-dd)
    placeholder: PropTypes.string,              (placeholder)
    locale: PropTypes.oneOf(['tw']),            ('tw' = 民國年)
    readonly: PropTypes.bool,                   (是否唯獨)
    disabled: PropTypes.bool                    (是否禁用)
};

3.TimePicker
TimePicker.propTypes = {                   
    value: PropTypes.string,                 (值 格式 hh:mm:ss)
    setValue: PropTypes.func.isRequired      (setState)
    onChange: PropTypes.func,                (onChange事件)
    placeholder: PropTypes.string,           (placeholder)
    readonly: PropTypes.bool,                (是否唯獨)
    disabled: PropTypes.bool                 (是否禁用)
};
              `}),e.jsx("h2",{children:"4.使用說明"}),e.jsx("div",{className:"text-lg ml-4 mb-4 whitespace-pre-wrap",children:`1. value日期格式都是 yyyy-mm-dd  
2. 年份下拉選單 會顯示目前年份上下總共20年(可以在元件程式內調整 calendarSetting.selectYearsRange)
3. 民國年的元件 min max 也要傳入民國年日期
`})]})]})};export{I as default};
