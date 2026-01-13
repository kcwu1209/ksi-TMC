import React, { useState } from 'react';
import Tree from '../../Component/Tree';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFolder, faCircleArrowRight } from '@fortawesome/free-solid-svg-icons'

const Folder = <FontAwesomeIcon icon={faFolder} className="text-yellow-400" />;
const leaf = <FontAwesomeIcon icon={faCircleArrowRight} className="text-[#8786c0]" />;
const treeData = [
  {
    label: '狗',
    id: 1,
    icon: Folder,
    children: [
      {
        label: '土狗',
        id: 2,
        icon: Folder,
        children: [
          {
            label: '黑狗',
            id: 274,
            url: "/Menu",
            icon: leaf,
          },
          {
            label: '白狗',
            id: 264,
            func: () => alert('test'),
            icon: leaf,
          },
          {
            label: '黃狗',
            id: 28944,
            func: () => alert('test'),
            icon: Folder,
            children: [
              {
                label: '小黃狗',
                id: 278904,
                icon: leaf,
              },
              {
                label: '大黃狗',
                id: 27890464,
                icon: leaf,
              }
            ]
          }
        ]
      },
      {
        label: '哈士奇',
        id: 4,
        func: () => alert('test123'),
        icon: leaf,
      }
    ]
  },
  {
    label: '貓',
    id: 112,
    icon: Folder,
    children: [
      {
        label: '美國短毛貓',
        id: 48,
        icon: Folder,
        children: [
          {
            label: '銀漸層',
            id: 5344,
            url: "/Menu",
            icon: leaf,
          },
          {
            label: '加白',
            id: 354,
            func: () => alert('test'),
            icon: leaf,
          }
        ]
      },
      {
        label: '英國短毛貓',
        id: 4254,
        func: () => alert('test123'),
        icon: leaf,
      }
    ]
  },
  {
    label: '豬',
    id: 11542,
    icon: Folder,
    children: [
      {
        label: '山豬',
        id: 4468,
        icon: leaf,
      },
      {
        label: '肉豬',
        id: 458787,
        func: () => alert('test123'),
        icon: leaf,
      }
    ]
  }
];



const Index = () => {

  const [Data, setData] = useState([...treeData]);

  return (
    <>
      <div className='flex flex-wrap gap-5'>
        <div>
          <h1 className='pb-4' >搜尋 </h1>
          <div style={{ height: "600px", width: "400px" }}>
            <Tree data={treeData} filterable />
          </div>
        </div>

        <div>
          <h1 className='pb-4'>拖拉</h1>
          <div style={{ height: "600px", width: "400px" }}>
            <Tree data={Data} setValue={setData} draggable />
          </div>
        </div>
      </div>

    
      <div>
        <h2>1.引入方式</h2>
        <div className="text-lg ml-4 mb-4">
          import Tree from '../../Component/Tree';
        </div>

        <h2>2.元件宣告</h2>
        <div className="text-lg ml-4 mb-4">
          {`<Tree {...TreeProps} />`}
        </div>

        <h2>3.Props</h2>

        <div className="text-lg whitespace-pre-wrap ml-4 mb-2">
          {` 
          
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
                  `}
        </div>

        <h2>4.使用說明</h2>
        <div className="text-lg ml-4 mb-4 whitespace-pre-wrap">
          {`1. 若設定 draggable = true ， 則需要設定 setValue props
2. 若設定 draggable = true ，data 內id必填且不能重複
`}
        </div>

      </div>
    </>


  );
};

export default Index;
