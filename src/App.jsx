import "./App.css";
import {
  Navigate,
  useRoutes,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { useSelector } from "react-redux";
import Login from "./Views/Login";
import { handleRoutersData, handleRoutersData_netCore } from "./Menus";
import Layout from "./Views/Shared/Layout";
import Home from "./Views/Home";
import { useRef, useState } from "react";
import { useEffect } from "react";
import IFAA340F from "./Views/IFAA/IFAA340F";
import SYSNEWS020 from "./Views/SYS/SYSNEWS020";
import { BACKENDVERSION } from "./Common/Const";

function App() {
  const menuData = useSelector((x) => x.menu);
  const [routers, setRouters] = useState([]);
  const navigate = useNavigate();
  const urlPathRef = useRef(useLocation().pathname);

  let allRoutes = [
    {
      path: "/Login",
      element: <Login />,
    },
    {
      path: "/",
      element: <Layout />,
      children: [
        {
          index: true,
          element: routers.length === 0 ? <></> : <SYSNEWS020 />,
        },
        {
          path: "/IFAA/IFAA340F",
          element: <IFAA340F />,
        },
        {
          path: "/SYS/SYSNEWS020",
          element: <SYSNEWS020 />,
        },
      ].concat(
        routers.map((x) => {
          return x;
        })
      ),
    },
    {
      path: "*",
      element: <Navigate replace to={"/"}></Navigate>,
    },
  ];

  useEffect(() => {
    BACKENDVERSION === "netCore"
      ? setRouters(handleRoutersData_netCore(menuData.menu))
      : setRouters(handleRoutersData(menuData.menu));

    if (menuData.menu.length > 0) {
      setTimeout(() => {
        navigate(urlPathRef.current);
      }, 0);
    }
  }, [menuData]);

  const routes = useRoutes(allRoutes);
  return routes;
}

export default App;
