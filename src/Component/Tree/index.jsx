import { useId, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAngleUp,
  faAngleDown,
  faXmark,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";

//避免不同元件互相拖拉拿來判斷是否同元件
var Current_Drag_Tree_ID;

// tree 背景顏色
const treeBgColor = "bg-[#f5f5f5]";
// 可拖拉目標顏色
const dragEnterColor = "#d3e8ed";
// 節點hover 背景顏色
const nodeHoverBgColor = "hover:bg-[#c2e8ce]";
//可拖區域樣式
const nodeDraggableClass =
  "cursor-grab hover:border-2 hover:border-sky-300 hover:border-solid hover:rounded-md";
//搜尋後資料樣式
const filterDataClass =
  "hover:text-[#409eff] hover:bg-[#dcdce0]  cursor-pointer";

//拖放類別 內部程式使用
const dropType = Object.freeze({
  node: "1", //放入children
  nodeBeside: "2", //插入node旁
});

/**
 *
 * @param {*} data    樹狀資料
 * @param {*} setValue
 * @param {*} draggable 是否拖拉
 * @param {*} filterable  是否有查詢功能
 * @returns
 */
const Tree = ({
  data,
  setValue,
  onChange,
  draggable = false,
  filterable = false,
  customFunc,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterData, setFilterData] = useState([]);
  const treeid = useId();

  /**
   * 選項點擊事件
   * @param {object} node
   */
  const handleOnclick = (node) => {
    if (node.func) {
      node.func();
    }
  };

  /**
   * DragStart事件 設定dataTransfer
   * @param {Event} e
   */
  const handleDragStart = (e) => {
    e.dataTransfer.setData("eid", e.target.dataset.id);
    Current_Drag_Tree_ID = treeid;
  };

  /**
   * DragEnter 事件 改變目標背景顏色
   * @param {Event} e
   * @param {JSX.Element} dropZoneRef 目標ref
   * @param {*} color 目標顏色
   * @returns
   */
  const handleOnDragEnter = (e, dropZoneRef, color) => {
    if (treeid !== Current_Drag_Tree_ID) {
      return;
    }
    if (e.target !== dropZoneRef.current) {
      return;
    }
    if (dropZoneRef.current) {
      dropZoneRef.current.style.backgroundColor = color;
    }
  };

  /**
   * DragLeave事件 離開目標 取消背景顏色
   * @param {Event} e
   * @param {JSX.Element} dropZoneRef
   * @returns
   */
  const handleOnDragLeave = (e, dropZoneRef) => {
    if (treeid !== Current_Drag_Tree_ID) {
      return;
    }
    if (
      e.relatedTarget.parentElement === null ||
      e.currentTarget.contains(e.relatedTarget)
    ) {
      return;
    }
    if (dropZoneRef.current) {
      dropZoneRef.current.style.backgroundColor = "";
    }
  };

  /**
   * DragOver事件  設定才可以拖放
   * @param {Event} e
   * @returns
   */
  const handleOnDragOver = (e) => {
    if (treeid !== Current_Drag_Tree_ID) {
      return;
    }
    e.preventDefault();
  };

  /**
   * Drop 事件
   * @param {Event} e
   * @param {JSX.Element} dropZoneRef  目標ref
   * @param {string} type dropType
   * @returns
   */
  const handleDrop = (e, dropZoneRef, type) => {
    if (treeid !== Current_Drag_Tree_ID) {
      return;
    }
    e.preventDefault();

    // drop 不會進dragLeave，要清除bgcolor
    if (dropZoneRef.current) {
      dropZoneRef.current.style.backgroundColor = "";
    }

    if (type === dropType.node) {
      handleDropChildren(e);
    } else if (type === dropType.nodeBeside) {
      handleDropBeside(e);
    }
  };

  /**
   * 處理拖拉放入node
   * @param {Event} e handleDrop的 event
   * @returns
   */
  const handleDropChildren = (e) => {
    if (!setValue) {
      return;
    }

    //取被拖曳節點的資料id
    const draggId = e.dataTransfer.getData("eid").toString() || null;
    if (draggId === null) {
      return;
    }

    //drop節點的資料id
    const dropId = e.target.dataset.id.toString();

    //drop自己return
    if (draggId === dropId) {
      return;
    }

    //找出 drag 的節點資料 與 drop的節點資料
    const draggedData = findNodeById(draggId, data);
    const dropData = findNodeById(dropId, data);

    if (!draggedData || !dropData) {
      return;
    }

    //放入原本就在的target children 中 return
    if (
      nodeHasChildren(dropData) &&
      dropData.children.find((x) => x.id.toString() === draggId)
    ) {
      return;
    }

    //放入自己children中的node return
    if (findNodeById(dropData.id, draggedData)) {
      return;
    }

    //刪除 drag節點資料
    let result = deleteNodeById(draggId, data);

    if (result) {
      if (!dropData.children || !Array.isArray(dropData.children)) {
        dropData.children = [];
      }
      //target加入drag
      dropData.children.push(draggedData);
      setValue([...data]);
      if (onChange) {
        onChange(data);
      }
    }
  };

  /**
   * 處理拖拉插入node旁邊
   * @param {*} e handleDrop的 event
   * @returns
   */
  const handleDropBeside = (e) => {
    if (!setValue) {
      return;
    }
    //取得drag
    const draggId = e.dataTransfer.getData("eid").toString() || null;

    if (draggId === null) {
      return;
    }
    const dragData = findNodeById(draggId, data);

    //取得深度index資料
    const dropStep = e.target.dataset.step.toString();
    if (!dragData) {
      return;
    }

    let stepList = dropStep.split("-");

    let targetData = data;
    //取target parent
    for (let i = 0; i < stepList.length - 1; i++) {
      targetData = targetData[parseInt(stepList[i])].children;
    }

    if (!targetData) {
      return;
    }

    //取target index
    let index;
    if (stepList[stepList.length - 1].includes("last")) {
      index = targetData.length;
    } else {
      index = parseInt(stepList[stepList.length - 1]);
    }

    //判斷位置如果在drag target的上下 return
    if (
      targetData[index]?.id.toString() === draggId ||
      (index - 1 >= 0 && targetData[index - 1]?.id.toString() === draggId)
    ) {
      return;
    }

    //刪除 drag資料
    let result = deleteNodeById(draggId, data);

    if (result) {
      //drag放入drop
      targetData.splice(index, 0, dragData);
      setValue([...data]);
      if (onChange) {
        onChange(data);
      }
    }
  };

  /**
   * tree刪除 node by id
   * @param {*} id node id
   * @param {*} nodes  tree data
   * @returns
   */
  const deleteNodeById = (id, nodes) => {
    for (let i = 0; i < nodes.length; i++) {
      let node = nodes[i];
      if (node.id.toString() === id.toString()) {
        nodes.splice(i, 1);
        return true;
      }
      if (node.children) {
        let deleted = deleteNodeById(id, node.children);
        if (deleted) {
          return true;
        }
      }
    }
    return false;
  };

  /**
   * tree找出節點 by id
   * @param {*} id  node id
   * @param {*} nodes  tree data
   * @returns
   */
  const findNodeById = (id, nodes) => {
    if (
      !nodes ||
      typeof nodes !== "object" ||
      (!nodes.children && !Array.isArray(nodes))
    ) {
      return null;
    }

    if (Array.isArray(nodes)) {
      for (let node of nodes) {
        if (node.id.toString() === id.toString()) {
          return node;
        }
        if (node.children && node.children.length > 0) {
          let foundNode = findNodeById(id.toString(), node.children);
          if (foundNode) {
            return foundNode;
          }
        }
      }
    } else {
      if (nodes.id.toString() === id.toString()) {
        return nodes;
      }
      if (nodes.children && nodes.children.length > 0) {
        let foundNode = findNodeById(id.toString(), nodes.children);
        if (foundNode) {
          return foundNode;
        }
      }
    }

    return null;
  };

  /**
   * 判斷是否有children
   * @param {*} node 節點資料
   * @returns
   */
  const nodeHasChildren = (node) => {
    return (
      node.children && Array.isArray(node.children) && node.children.length > 0
    );
  };

  /**
   * 找出符合條件的所有node
   * @param {*} nodes tree data
   * @param {*} filterCondition filter function
   * @returns
   */
  const collectLeafNodes = (nodes, filterCondition) => {
    let leafNodes = [];

    const traverse = (node) => {
      if (!node.children || node.children.length === 0) {
        if (filterCondition(node)) {
          leafNodes.push(node);
        }
      } else {
        node.children.forEach(traverse);
      }
    };

    nodes.forEach(traverse);
    return leafNodes;
  };

  /**
   * 依照輸入內容filter符合資料
   * @param {Event} e
   * @returns
   */
  const filterTree = (e) => {
    setSearchTerm(e.target.value);

    if (!e.target.value) {
      setFilterData([]);
      return;
    }
    let filter = (node) =>
      node.label?.toLowerCase().includes(e.target.value.toLowerCase()) ||
      node.url?.toLowerCase().includes(e.target.value.toLowerCase());
    let filteredTree = collectLeafNodes(data, filter);
    setFilterData([...filteredTree]);
  };

  /**
   * 清除搜尋框
   */
  const clearSearch = () => {
    setSearchTerm("");
    setFilterData([]);
  };

  return (
    <div
      className={`h-full w-full overflow-y-hidden  hover:overflow-y-auto  border-r-2  border-solid border-[#d3d3d3] shadow-sm ${treeBgColor}`}
    >
      {filterable && (
        <div
          className={`relative p-4 flex items-center gap-3 border-b-[1px] border-solid border-gray-300 `}
        >
          <FontAwesomeIcon icon={faMagnifyingGlass}></FontAwesomeIcon>
          <input
            type="text"
            value={searchTerm}
            onChange={filterTree}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-sky-300"
          />
          {searchTerm && (
            <FontAwesomeIcon
              className="text-gray-400 absolute right-6 top-1/2 transform -translate-y-1/2 cursor-pointer"
              icon={faXmark}
              onClick={clearSearch}
            ></FontAwesomeIcon>
          )}
        </div>
      )}
      <ul>
        {filterData.length > 0 && (
          <>
            <div
              className={`m-2 pb-2 border-b-[2px] border-solid border-gray-400 `}
            >
              搜尋符合結果 {filterData.length} 筆：
            </div>
            {filterData.map((node, index) => (
              <li key={index} className={filterDataClass}>
                <Link
                  className="py-4 pl-4 h-full w-full block "
                  {...(node.url
                    ? { to: node.url }
                    : {
                        onClick: () => {
                          handleOnclick(node);
                        },
                      })}
                >
                  {node.label}
                </Link>
              </li>
            ))}
          </>
        )}
      </ul>
      <ul>
        {data.map((node, index) => (
          <TreeNode
            key={index}
            node={node}
            depth={0}
            drag={draggable}
            isLast={index === data.length - 1}
            step={`${index}`}
            handleOnclick={handleOnclick}
            handleDragStart={handleDragStart}
            handleDrop={handleDrop}
            handleOnDragOver={handleOnDragOver}
            handleOnDragEnter={handleOnDragEnter}
            handleOnDragLeave={handleOnDragLeave}
            nodeHasChildren={nodeHasChildren}
            customFunc={() => customFunc()}
          />
        ))}
      </ul>
    </div>
  );
};

/**
 * 
 * @param {*} node  node object
 * @param {*} isLast  是否是最後一筆資料
 * @param {*} step 紀錄資料深度 index 
 * @param {*} depth  資料深度
 * @param {*} drag 是否可拖拉

 * @returns 
 */
const TreeNode = ({
  node,
  isLast,
  step,
  nodeHasChildren,
  handleDragStart,
  handleOnDragOver,
  handleOnDragEnter,
  handleOnDragLeave,
  handleDrop,
  handleOnclick,
  depth,
  drag,
  customFunc,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropZoneRef = useRef();
  const dropZoneTopRef = useRef();
  const dropZoneDownRef = useRef();

  /**
   * 開啟關閉處理
   * @param {Event} e
   */
  const handleToggle = (e) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  /**
   * 拖拉區域 props object  分node 跟 node插入區域
   * @param {JSX.Element} dropRef drop ref
   * @param {string} color dragEnter 顏色
   * @param {string} type  dropType
   * @returns
   */
  const dropProps = (dropRef, color, type) => {
    return {
      onDragOver: handleOnDragOver,
      onDragEnter: (event) => {
        handleOnDragEnter(event, dropRef, color);
      },
      onDragLeave: (event) => {
        handleOnDragLeave(event, dropRef);
      },
      onDrop: (event) => {
        handleDrop(event, dropRef, type);
      },
    };
  };

  /**
   * 層級越多顏色越深
   * @param {number} depth 深度
   * @returns style filter
   */
  const backgroundFilter = (depth) => {
    return {
      style: {
        filter: `brightness(${100 - 2 * depth}%)`,
      },
    };
  };

  /**
   * 每一層級的margin left
   * @param {*} depth 深度
   * @returns style marginLeft
   */
  const nodeMargin = (depth) => {
    return {
      style: {
        marginLeft: `${depth * 20}px`,
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
      },
    };
  };

  const handleRightClick = (e, url) => {
    //customFunc();
    if (e.nativeEvent.button === 2) {
      window.open(url, "_blank");
    }
  };
  return (
    <li className={treeBgColor} {...backgroundFilter(depth)}>
      {drag && (
        <div
          ref={dropZoneTopRef}
          className={`h-[6px] pl-2 ${treeBgColor}}`}
          data-step={`${step}`}
          {...nodeMargin(depth)}
          {...dropProps(dropZoneTopRef, dragEnterColor, dropType.nodeBeside)}
        ></div>
      )}

      {nodeHasChildren(node) ? (
        <button
          data-id={node.id}
          ref={dropZoneRef}
          className={` w-full text-left p-4 pl-2  flex items-center ${nodeHoverBgColor}  
                ${
                  isOpen && nodeHasChildren(node)
                    ? "border-b-[1px] border-solid border-[#dfdfdf]"
                    : ""
                }`}
          {...(nodeHasChildren(node) ? { onClick: handleToggle } : {})}
          {...(drag && dropProps(dropZoneRef, dragEnterColor, dropType.node))}
        >
          <div data-id={node.id} className="flex-1">
            <span
              data-id={node.id}
              id={useId()}
              draggable={drag}
              className={`p-1 ${drag && nodeDraggableClass} `}
              onDragStart={handleDragStart}
              {...nodeMargin(depth)}
            >
              {node.icon && <span className="mr-2">{node.icon}</span>}
              {node.label}
            </span>
          </div>

          {nodeHasChildren(node) && (
            <FontAwesomeIcon
              icon={isOpen ? faAngleUp : faAngleDown}
              className="text-[#B1b1b3] ml-auto"
            ></FontAwesomeIcon>
          )}
        </button>
      ) : (
        <Link
          data-id={node.id}
          ref={dropZoneRef}
          className={`p-4  pl-2 cursor-pointer flex items-center  ${nodeHoverBgColor}  
                ${
                  isOpen && nodeHasChildren(node)
                    ? "border-b-[1px] border-solid border-[#dfdfdf]"
                    : ""
                }`}
          {...(!nodeHasChildren(node)
            ? node.url
              ? {
                  to: node.url,
                  onContextMenu: (e) => handleRightClick(e, node.url),
                  onClick: (e) => handleRightClick(e, node.url),
                }
              : {
                  onClick: () => {
                    handleOnclick(node);
                  },
                }
            : {})}
          {...(drag && dropProps(dropZoneRef, dragEnterColor, dropType.node))}
        >
          <div data-id={node.id} className="flex-1">
            <span
              data-id={node.id}
              id={useId()}
              draggable={drag}
              className={`p-1 ${drag && nodeDraggableClass} `}
              onDragStart={handleDragStart}
              {...nodeMargin(depth)}
            >
              {node.icon && <span className="mr-2">{node.icon}</span>}
              {node.label}
            </span>
          </div>

          {nodeHasChildren(node) && (
            <FontAwesomeIcon
              icon={isOpen ? faAngleUp : faAngleDown}
              className="text-[#B1b1b3] ml-auto"
            ></FontAwesomeIcon>
          )}
        </Link>
      )}

      {isOpen && node.children && node.children.length > 0 && (
        <ul>
          {node.children.map((child, index) => (
            <TreeNode
              key={child.id}
              nodeHasChildren={nodeHasChildren}
              node={child}
              depth={depth + 1}
              open={open}
              drag={drag}
              isLast={index === node.children.length - 1}
              step={`${step}-${index}`}
              handleOnclick={handleOnclick}
              handleDragStart={handleDragStart}
              handleDrop={handleDrop}
              handleOnDragOver={handleOnDragOver}
              handleOnDragEnter={handleOnDragEnter}
              handleOnDragLeave={handleOnDragLeave}
              customFunc={() => customFunc()}
            />
          ))}
        </ul>
      )}
      {isLast && drag && (
        <div
          ref={dropZoneDownRef}
          className={`h-[6px] pl-2 ${treeBgColor}}`}
          {...nodeMargin(depth)}
          {...dropProps(dropZoneDownRef, dragEnterColor, dropType.nodeBeside)}
          data-step={`${step}.last`}
        ></div>
      )}
    </li>
  );
};

const lazyTreeType = () => treedata_prop;

const treedata_prop = PropTypes.shape({
  label: PropTypes.string,
  id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  icon: PropTypes.element,
  children: PropTypes.arrayOf(lazyTreeType),
});

Tree.propTypes = {
  data: PropTypes.arrayOf(treedata_prop).isRequired,
  setValue: PropTypes.func,
  onChange: PropTypes.func,
  draggable: PropTypes.bool,
  filterable: PropTypes.bool,
  customFunc: PropTypes.func,
};

export default Tree;
