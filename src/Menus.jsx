import LoadingSkelenton from "./Layout/loadingSkelenton";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faFolder } from "@fortawesome/free-solid-svg-icons";
import _ from "lodash-es";
import { Suspense, lazy } from "react";
import { COMMONREQUEST } from "./Common/Const";
import { BACKENDVERSION } from "/src/Common/Const.js";
const modules = import.meta.glob("./Views/*/*");

/**
 * lazyLoad & dynamic 元件
 * @param {*} path
 * @returns
 */
const LoadableComponent = (path) => {
  //參考 https://juejin.cn/post/7218032919008624700
  //不可直接 lazy( ()=> import(路徑) )  build完run會報錯 找不到js file

  let LazyComponent;
  if (!modules[`${path}.jsx`]) {
    LazyComponent = function NotFound() {
      return <div>系統找不到程式</div>;
    };
  } else {
    LazyComponent = lazy(modules[`${path}.jsx`]);
  }

  return (
    <Suspense fallback={<LoadingSkelenton />}>
      <LazyComponent />
    </Suspense>
  );
};

/**
 * 取得 Tree 元件傳入資料型態
 * @param {*} ProgIcon
 * @param {*} Folder
 * @param {*} menuItems
 * @param {*} parentId
 * @returns
 */
const organizeMenuTree = (ProgIcon, Folder, menuItems, parentId = 0) => {
  const children = menuItems.filter(
    (menuItem) => menuItem.parentId === parentId
  );
  children.forEach((child) => {
    if (child.type === "P") {
      child.icon = ProgIcon;
      child.url = `/${child.url_path}/${child.prog_no}`;
    }
    if (child.type === "M") {
      child.icon = Folder;
    }
    child.label = child.text;
    child.id = child.ID;
    child.children = organizeMenuTree(ProgIcon, Folder, menuItems, child.ID);
  });

  return children;
};

//netCore版本的處理Menu Tree
const organizeMenuTree_netCore = (ProgIcon, Folder, menuItems) => {
  const traverse = (items) => {
    items.forEach((item) => {
      if (item.children === null) {
        item.icon = ProgIcon;
        item.url = `/${item.url_path}/${item.url}`;
      } else {
        item.icon = Folder;
        traverse(item.children);
      }
    });
  };

  traverse(menuItems);
  return menuItems;
};

/**
 * 取Menu資料
 */
const getMenu = async () => {
  return new Promise((resolve, reject) => {
    if (BACKENDVERSION === "netCore") {
      COMMONREQUEST("Index")
        .get("/LoadMenu")
        .then((response) => {
          resolve(response.data);
        })
        .catch((error) => {
          reject(error);
        });
    } else {
      COMMONREQUEST("index")
        .get("/init")
        .then((response) => {
          resolve(response.data.masterData);
        })
        .catch((error) => {
          reject(error);
        });
    }
  });
};

/**
 * 取得Menu Tree Data
 * @param {*} data
 * @returns
 */
const handleMenuData = (data) => {
  if (!Array.isArray(data) || data.length === 0) {
    return [];
  }
  const ProgIcon = (
    <FontAwesomeIcon icon={faCheck} className="left mr-2 text-red-400" />
  );
  const Folder = (
    <FontAwesomeIcon icon={faFolder} className="text-yellow-400" />
  );

  let copyMenuData = _.cloneDeep(data);
  let result =
    BACKENDVERSION === "netCore"
      ? organizeMenuTree_netCore(ProgIcon, Folder, copyMenuData)
      : organizeMenuTree(ProgIcon, Folder, copyMenuData);
  return result;
};

/**
 * 取得react useRoutes 資料
 * @param {*} data
 * @returns
 */
const handleRoutersData = (data) => {
  if (!Array.isArray(data) || data.length === 0) {
    return [];
  }

  let copyMenuData = _.cloneDeep(data);

  let routersData = copyMenuData
    .filter((menuItem) => menuItem.type === "P")
    .map((menuItem) => {
      let path = `/${menuItem.url_path}/${menuItem.prog_no}`;
      return {
        path: path, //url 路徑
        element: LoadableComponent(`./Views${path}`),
      };
    });

  return routersData;
};

//netCore版本的處理ROUTER
const handleRoutersData_netCore = (data) => {
  if (!Array.isArray(data) || data.length === 0) {
    return [];
  }

  let copyMenuData = _.cloneDeep(data);

  let routersData = [];
  const traverse = (items) => {
    items.forEach((item) => {
      if (item.children === null) {
        let path = `/${item.url_path}/${item.url}`;
        routersData.push({
          path: path, //url 路徑
          element: LoadableComponent(`./Views${path}`),
        });
      } else {
        traverse(item.children);
      }
    });
  };
  traverse(copyMenuData);
  return routersData;
};

export {
  getMenu,
  handleMenuData,
  handleRoutersData_netCore,
  handleRoutersData,
};
