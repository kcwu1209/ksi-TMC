import { Outlet, useNavigate } from "react-router-dom";
import Menu from "../../Component/Menu";
import Tree from "../../Component/Tree";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faBars,
  faPen,
  faPowerOff,
  faBullhorn,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import React, { useEffect, useState, createContext } from "react";
import Background from "../../assets/img/ui-bg.png";
import { Link } from "react-router-dom";
import swal from "../../Common/SweetAlert";
import { useDispatch, useSelector } from "react-redux";
import { handleMenuData } from "../../Menus";
import { getMenu } from "../../Menus";
import { setMenuData } from "../../CustomHook/Redux/slice/Menu";
import Clock from "../../CustomHook/Clock";
import LoadingSkelenton from "../../Layout/loadingSkelenton";
import { BASEURL, BACKENDVERSION } from "../../Common/Const";
import axios from "axios";
import logo from "../../assets/img/logo.png";

export const LoadingContext = createContext();

const Layout = () => {
  const navigate = useNavigate();
  const [menuIsOpen, setMenuIsOpen] = useState(true);
  const [showloading, setshowloading] = useState(false);
  const [pna, setPna] = useState("");

  const MenuState = useSelector((state) => state.menu);
  const isMobileWidth = useCheckMobileScreen();
  const MenuIcon = (
    <FontAwesomeIcon icon={faUser} className="left mr-2 text-black" />
  );

  const items = [
    {
      label: "密碼修改",
      function: () => {
        navigate("/IFAA/IFAA340F");
      },
      type: "func",
      icon: <FontAwesomeIcon icon={faPen}></FontAwesomeIcon>,
    },
    {
      label: "公佈欄",
      function: () => {
        navigate("/SYS/SYSNEWS020");
      },
      type: "func",
      icon: <FontAwesomeIcon icon={faBullhorn}></FontAwesomeIcon>,
    },
    {
      label: "登出",
      function: () => {
        if (BACKENDVERSION === "netCore") {
          console.log(JSON.parse(localStorage.getItem("key")));
          console.log(JSON.parse(localStorage.getItem("key")).accessToken);
          axios
            .get(BASEURL + "/api/Auth/Logout", {
              headers: {
                authorization:
                  "Bearer " +
                  JSON.parse(localStorage.getItem("key")).accessToken,
              },
            })
            .then((response) => {
              localStorage.removeItem("key");
              navigate("/Login");
            })
            .catch((error) => {
              swal.fire("登出失敗", "", "error");
            });
        } else {
          axios
            .post(BASEURL + "/Logout", {
              headers: {
                authorization:
                  "Bearer " +
                  JSON.parse(localStorage.getItem("key")).accessToken,
              },
            })
            .then((response) => {
              localStorage.removeItem("key");
              navigate("/Login");
            })
            .catch(() => {
              swal.fire("登出失敗", "", "error");
            });
        }
      },
      type: "func",
      icon: <FontAwesomeIcon icon={faPowerOff}></FontAwesomeIcon>,
    },
  ];

  const dispatch = useDispatch();

  useEffect(() => {
    if (!localStorage.getItem("key")) {
      navigate("/Login");
    } else {
      const keyData = JSON.parse(localStorage.getItem("key"));
      if (keyData && keyData.userNa) {
        setPna(keyData.userNa);
      }
      if (MenuState.menu.length === 0) {
        getMenu()
          .then((data) => {
            dispatch(setMenuData(data));
          })
          .catch(() => {
            swal.fire("系統錯誤", "", "error");
            navigate("/Login");
          });
      }
    }
  }, []);

  return MenuState.menu.length === 0 ? (
    <div className="pt-10">
      {" "}
      <LoadingSkelenton />
    </div>
  ) : (
    <>
      <header className=" bg-[#409eff] min-h-[60px] text-black flex items-center justify-between px-4 ksi-nav">
        <div>
          <h1>
            <FontAwesomeIcon
              icon={menuIsOpen ? faXmark : faBars}
              role="button"
              className="mr-2"
              onClick={() => {
                setMenuIsOpen(!menuIsOpen);
              }}
            />
            {/* <Link to={"/"} className='text-[20px] hover:text-stone-200' >國興資訊範例網站</Link> */}
          </h1>
        </div>
        <div className="hidden items-center md:flex ">
          <label className={`control-label`}>
            更新日期:113/05/23 10:30 ver-11657
          </label>
          <Menu
            btntext={pna}
            icon={MenuIcon}
            data={items}
            className="w-full md:w-1/2 lg:w-1/3"
          />
        </div>
      </header>
      <main className="flex">
        {isMobileWidth ? (
          <div
            className={` z-[500] absolute left-0 top-[60px]  ${
              menuIsOpen ? "w-full  bg-[#5959598f] " : " w-0 bg-transparent"
            }`}
            onClick={() => {
              setMenuIsOpen(false);
            }}
          >
            <div
              className={` transition-all duration-300 ease-in-out  overflow-y-auto  ${
                !menuIsOpen ? " w-0" : "w-[320px]"
              }`}
              style={{ height: "calc(100vh - 60px)" }}
              onClick={(e) => e.stopPropagation()}
            >
              <MenuComponent data={MenuState.menu} />
            </div>
          </div>
        ) : (
          <div
            className={` transition-all duration-300 ease-in-out  overflow-y-auto ${
              !menuIsOpen ? " w-0" : "w-[320px]"
            }`}
            style={{ height: "calc(100vh - 60px)" }}
          >
            <MenuComponent data={MenuState.menu} />
          </div>
        )}
        <LoadingContext.Provider value={{ showloading, setshowloading }}>
          <div
            id="Outlet"
            className={`px-2 flex-1  bg-[#f5f5f5] overflow-y-auto`}
            style={{
              height: "calc(100vh - 60px)",
              backgroundImage: `url(${Background})`,
            }}
          >
            {showloading ? (
              <div className="loader-container"></div>
            ) : (
              <div></div>
            )}

            <Outlet />
          </div>
        </LoadingContext.Provider>
      </main>
    </>
  );
};

/**
 * 避免 menuIsOpen 造成Tree重新渲染
 */
const MenuComponent = React.memo(function preventReRender({
  data,
  customFunc,
}) {
  return (
    <Tree data={handleMenuData(data)} filterable customFunc={customFunc} />
  );
});

/**
 * check 寬度 < 768
 * @returns
 */
const useCheckMobileScreen = () => {
  const [isMobile, setIsMoble] = useState(window.innerWidth <= 768);

  const handleWindowSizeChange = () => {
    if (window.innerWidth <= 768) {
      setIsMoble(true);
    } else {
      setIsMoble(false);
    }
  };

  useEffect(() => {
    window.addEventListener("resize", handleWindowSizeChange);
    //關閉瀏覽器時清除localStorage
    // window.addEventListener("beforeunload", function () {
    //   localStorage.clear();
    // });

    return () => {
      window.removeEventListener("resize", handleWindowSizeChange);
    };
  }, []);

  return isMobile;
};

export default Layout;
