import { useEffect, useState } from "react";
import swal from "../Common/SweetAlert";
import Input from "../Component/Input";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Background from "../assets/img/login_bg.png";
import bgItem from "../assets/img/logo_title.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEyeSlash } from "@fortawesome/free-solid-svg-icons/faEyeSlash";
import { faEye } from "@fortawesome/free-solid-svg-icons/faEye";
import { faLock } from "@fortawesome/free-solid-svg-icons/faLock";
import { faUser } from "@fortawesome/free-solid-svg-icons/faUser";
import { BASEURL, BACKENDVERSION } from "/src/Common/Const.js";

const Login = () => {
  localStorage.removeItem("key");
  const [account, setA] = useState("");
  const [pwd, setP] = useState("");
  const [code, setC] = useState("");
  const [codeIMG, setCIMG] = useState("");
  const [sid, setSid] = useState("");
  const [inputType, setInputType] = useState("password");
  const [showHideClass, setShowHideClass] = useState(faEye);
  const navigate = useNavigate();

  const [PNA, setPNA] = useState("");

  const getCode = () => {
    if (BACKENDVERSION === "netCore") {
      axios
        .get(BASEURL + "/api/Auth/GetCaptcha", {
          headers: {
            authorization: "Basic a3NpOjA0MjI2MzM5Njg=",
          },
          responseType: "arraybuffer", //重要
        })
        .then((response) => {
          const contentDisposition = response.headers["content-disposition"];
          const filename = contentDisposition
            .split(";")
            .find((part) => part.trim().startsWith("filename="))
            .split("=")[1]
            .replace(/['"]/g, "");
          setSid(filename);

          const base64Image =
            "data:image/png;base64," +
            btoa(
              new Uint8Array(response.data).reduce(
                (data, byte) => data + String.fromCharCode(byte),
                ""
              )
            );
          setCIMG(base64Image);
        })
        .catch((error) => {
          swal.fire("取得驗證碼失敗", "", "error");
        });
    }
  };

  const login = () => {
    if (BACKENDVERSION === "netCore") {
      axios
        .post(
          BASEURL + "/api/Auth/Login",
          {
            PNO: account,
            PWD: pwd,
            CODE: code,
            sessionId: sid,
          },
          {
            headers: {
              authorization: "Basic a3NpOjA0MjI2MzM5Njg=",
            },
          }
        )
        .then((response) => {
          localStorage.setItem("key", JSON.stringify(response.data.Result));
          setPNA(response.data.Result.userNa);
          navigate("/");
        })
        .catch((error) => {
          swal.fire("登入失敗", "", "error");
        });
    } else {
      axios
        .post(
          BASEURL + "/Token",
          {
            PASS_NO: account,
            PASS_WD: pwd,
          },
          {
            headers: {
              authorization: "Basic a3NpOjA0MjI2MzM5Njg=",
            },
          }
        )
        .then((response) => {
          localStorage.setItem("key", JSON.stringify(response.data.Result));
          navigate("/");
        })
        .catch(() => {
          swal.fire("登入失敗", "", "error");
        });
    }
  };

  const showPassword = () => {
    if (pwd) {
      if (inputType === "password") {
        setInputType("text");
        setShowHideClass(faEyeSlash);
      } else {
        setInputType("password");
        setShowHideClass(faEye);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      login();
    }
  };

  useEffect(() => {
    if (BACKENDVERSION === "netCore") {
      if (localStorage.getItem("key")) {
        navigate("/");
      } else {
        getCode();
      }
    }
  }, []);

  return (
    <div
      className=" flex flex-col justify-center items-center h-screen gap-2"
      style={{
        backgroundImage: `url(${Background})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundAttachment: "fixed",
        backgroundPosition: "left",
      }}
      onKeyDown={handleKeyDown}
    >
      <img id="bgItem" src={bgItem} />
      <div
        className="form-horizontal"
        style={{
          maxWidth: "460px",
          margin: "15px 0px",
          padding: "60px 100px",
          border: "1px solid #ccc",
          borderRadius: "10px",
          background: "rgba(239, 239, 239, 0.49)",
          boxShadow: "2px 16px 22px 0 #9E9E9E",
        }}
      >
        <div className="grid grid-cols-12" style={{ marginBottom: "15px" }}>
          <div className="col-span-4 sm:col-span-4 md:col-span-3  control-title">
            <label className="control-label">帳號</label>
          </div>
          <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-9 xl:col-span-9 relative">
            <div className="relative">
              <Input
                value={account}
                setValue={setA}
                type="text"
                style={{ paddingLeft: "40px" }}
              />
              <FontAwesomeIcon
                icon={faUser}
                className="absolute left-3 top-1/2 transform -translate-y-1/2"
              />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-12" style={{ marginBottom: "15px" }}>
          <div className="col-span-4 sm:col-span-4 md:col-span-3 control-title">
            <label className="control-label">密碼</label>
          </div>
          <div className="col-span-7 sm:col-span-7 md:col-span-8 lg:col-span-9 xl:col-span-9 relative">
            <div className="relative">
              <Input
                value={pwd}
                setValue={setP}
                type={inputType}
                style={{ paddingLeft: "40px" }}
              />
              <FontAwesomeIcon
                icon={faLock}
                className="absolute left-3 top-1/2 transform -translate-y-1/2"
              />
              <span
                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer me-3"
                onClick={showPassword}
              >
                <FontAwesomeIcon icon={showHideClass} />
              </span>
            </div>
          </div>
        </div>
        {BACKENDVERSION === "netCore" && (
          <div className="grid grid-cols-12" style={{ marginBottom: "15px" }}>
            <div className="col-span-4 sm:col-span-4 md:col-span-3 control-title">
              <label className="control-label">驗證碼</label>
            </div>
            <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-9 xl:col-span-9 relative">
              <div className="relative">
                <Input
                  value={code}
                  setValue={setC}
                  type="text"
                  style={{ paddingLeft: "40px" }}
                />
                <FontAwesomeIcon
                  icon={faUser}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2"
                />
              </div>
              {codeIMG && <img src={codeIMG} alt="驗證碼" className="mt-2" />}
            </div>
          </div>
        )}
        <button
          onClick={login}
          className=" p-3 text-white w-full "
          style={{ background: "#E2762E", borderRadius: "5px" }}
        >
          登入
        </button>
      </div>
    </div>
  );
};

export default Login;
