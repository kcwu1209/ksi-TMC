import{r as c,j as e,T as r,F as i,e as d,g as o}from"./index-FTyeBUOm.js";const a=e.jsx(i,{icon:d,className:"text-yellow-400"}),l=e.jsx(i,{icon:o,className:"text-[#8786c0]"}),s=[{label:"狗",id:1,icon:a,children:[{label:"土狗",id:2,icon:a,children:[{label:"黑狗",id:274,url:"/Menu",icon:l},{label:"白狗",id:264,func:()=>alert("test"),icon:l},{label:"黃狗",id:28944,func:()=>alert("test"),icon:a,children:[{label:"小黃狗",id:278904,icon:l},{label:"大黃狗",id:27890464,icon:l}]}]},{label:"哈士奇",id:4,func:()=>alert("test123"),icon:l}]},{label:"貓",id:112,icon:a,children:[{label:"美國短毛貓",id:48,icon:a,children:[{label:"銀漸層",id:5344,url:"/Menu",icon:l},{label:"加白",id:354,func:()=>alert("test"),icon:l}]},{label:"英國短毛貓",id:4254,func:()=>alert("test123"),icon:l}]},{label:"豬",id:11542,icon:a,children:[{label:"山豬",id:4468,icon:l},{label:"肉豬",id:458787,func:()=>alert("test123"),icon:l}]}],h=()=>{const[t,n]=c.useState([...s]);return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"flex flex-wrap gap-5",children:[e.jsxs("div",{children:[e.jsx("h1",{className:"pb-4",children:"搜尋 "}),e.jsx("div",{style:{height:"600px",width:"400px"},children:e.jsx(r,{data:s,filterable:!0})})]}),e.jsxs("div",{children:[e.jsx("h1",{className:"pb-4",children:"拖拉"}),e.jsx("div",{style:{height:"600px",width:"400px"},children:e.jsx(r,{data:t,setValue:n,draggable:!0})})]})]}),e.jsxs("div",{children:[e.jsx("h2",{children:"1.引入方式"}),e.jsx("div",{className:"text-lg ml-4 mb-4",children:"import Tree from '../../Component/Tree';"}),e.jsx("h2",{children:"2.元件宣告"}),e.jsx("div",{className:"text-lg ml-4 mb-4",children:"<Tree {...TreeProps} />"}),e.jsx("h2",{children:"3.Props"}),e.jsx("div",{className:"text-lg whitespace-pre-wrap ml-4 mb-2",children:` 
          
          const treedata_prop = PropTypes.shape({             (data結構)
              label: PropTypes.string,
              id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
              icon: PropTypes.element,
              children: PropTypes.arrayOf(lazyTreeType),
          });

          Tree.propTypes = {
              data: PropTypes.arrayOf(treedata_prop).isRequired,  (樹狀資料)
              setValue: PropTypes.func,                           (setValue)
              onChange: PropTypes.func                            (onChange事件)
              draggable:PropTypes.bool,                           (是否可拖拉)
              filterable:PropTypes.bool,                          (顯示查詢功能)
          };

            data = [                       (樹狀結構 Recursive Data )
              label: '狗',
              id: 1,
              icon: Folder,
              children: [...]
            ]
                  `}),e.jsx("h2",{children:"4.使用說明"}),e.jsx("div",{className:"text-lg ml-4 mb-4 whitespace-pre-wrap",children:`1. 若設定 draggable = true ， 則需要設定 setValue props
2. 若設定 draggable = true ，data 內id必填且不能重複
`})]})]})};export{h as default};
