import { useEffect, useState, useContext } from "react";
import { Container, Title, ButtonGroup } from "./layout_component";
import LoadingSkelenton from "./loadingSkelenton";
import PropTypes from "prop-types";
import { COMMONREQUEST, doQuOther } from "../Common/Const";
import swal from "../Common/SweetAlert";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { _doBatchOK, _doUpload } from "./mylib";
import React from "react";
import { LoadingContext } from "../Views/Shared/Layout";
import { nvl, findLabelByUrlInArray, isEmpty } from "../Common/Function";
import { useSelector } from "react-redux";

const panelMaster = ({ children }) => {
  return <div>{children}</div>;
};

/**
 * RLayout
 * @param {{progNo:string 程式代號,title:string 程式標題,
 * masterHookForm:import("react-hook-form").UseFormReturn panelMaster的ReactHookForm物件,setOpData:Function 設定opdate的SetState函式,
 * events:object 監聽事件,btnTypes:Array 要顯示的按鈕}} param0
 * @returns
 */

const TLayout = ({
  progNo = "",
  title = "",
  masterHookForm = {},
  setOpData = () => {},
  events = {},
  children,
  needUpload = false, // 新增接收 needUpload 狀態
  buttonText = "開始", // 默認按鈕文字為「開始」
  swalTitle = "確定執行?",
}) => {
  //進入頁面loading
  const [loaded, setLoaded] = useState(false);
  // event loading 動畫
  const { showloading, setshowloading } = useContext(LoadingContext);

  const MenuState = useSelector((state) => state.menu); //選單資料
  const [sortTitle, setSortTitle] = useState(""); //排序後的tile
  /**
   * 供外部使用的檔案上傳方法
   */
  events.doUpload = () => {
    return new Promise((resolve, reject) => {
      _doUpload(
        events.uploadingEvent,
        events.uploadedEvent,
        setshowloading,
        resolve, // 上傳成功時呼叫 resolve
        reject // 上傳失敗時呼叫 reject
      );
    });
  };

  //初始化
  useEffect(() => {
    const fetchInitData = () => {
      COMMONREQUEST(progNo)
        .get("/init")
        .then((response) => {
          masterHookForm.setValue("searchData", response.data.searchData);
          setOpData(response.data.opData);

          //取得選單的title
          if (MenuState.menu.length > 0){
            var menuTitle = findLabelByUrlInArray(MenuState.menu, progNo);
            setSortTitle(isEmpty(menuTitle) ? title : menuTitle + "(" + progNo + ")");
          }
          //初始化事件
          if (events.inited) {
            events.inited(response.data);
          }
        })
        .catch((error) => {
          console.error("fetchInitData error", error);
          swal.fire("初始化失敗", "", "error");
        })
        .finally(() => {
          setLoaded(true);
        });
    };

    fetchInitData();
  }, []);

  /**
   * 表單送出處理函式
   */
  const handleSubmit = () => {
    const onSubmit = (data) => {
      const executeBatch = () => {
        if (events.customOnClick) {
          events.customOnClick();
        } else if (needUpload && typeof events.doUpload === "function") {
          events
            .doUpload()
            .then(() => {
              _doBatchOK(
                COMMONREQUEST(progNo),
                masterHookForm.getValues("searchData"),
                events.batchOKing,
                events.batchOKed,
                setshowloading
              );
            })
            .catch((error) => {
              console.error("上傳失敗", error);
              swal.fire("上傳失敗", "", "error");
            });
        } else {
          _doBatchOK(
            COMMONREQUEST(progNo),
            masterHookForm.getValues("searchData"),
            events.batchOKing,
            events.batchOKed,
            setshowloading
          );
        }
      };

      if (swalTitle) {
        swal
          .fire({
            title: swalTitle,
            icon: "info",
            showCancelButton: true,
          })
          .then((result) => {
            if (result.isConfirmed) {
              executeBatch();
            }
          });
      } else {
        executeBatch();
      }
    };

    const onError = (errors) => {
      let firstErrorMsg = Object.values(errors.searchData)[0]?.message;
      if (firstErrorMsg) swal.fire(firstErrorMsg, "", "error");
    };
    masterHookForm.handleSubmit(onSubmit, onError)();
  };

  /**
   * 渲染自定義按鈕區塊
   * @returns React element
   */
  // const renderRightNavBtn = () => {
  //   return React.Children.toArray(children).find(
  //     (child) => child.type.name === TLayout.rightNavBtn.name
  //   );
  // };

  return loaded ? (
    <Container>
      <Title>{sortTitle}</Title>
      <div className="w-full" id="panelMaster">
        {children}
      </div>
      {/* <ButtonGroup rightNavBtn={renderRightNavBtn()}></ButtonGroup> */}
      <div className="w-full pt-3">
        <div className="grid grid-cols-12" id="footerButton">
          <div className="col-span-8 flex justify-center">
            <button
              type="button"
              id="btnBatchOK"
              className="btn bg-[#1f6650] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#409eff] !px-4 !py-2"
              style={{ width: "200px" }}
              onClick={() => {
                handleSubmit();
              }}
            >
              <FontAwesomeIcon icon={faCheck} />
              {buttonText} {/* 使用動態的按鈕文字 */}
            </button>
          </div>
        </div>
      </div>
    </Container>
  ) : (
    <LoadingSkelenton />
  );
};

const rightNavBtn = ({ children }) => {
  return <>{children}</>;
};

TLayout.propTypes = {
  title: PropTypes.string,
  progNo: PropTypes.string.isRequired,
  masterHookForm: PropTypes.object,
  setOpData: PropTypes.func,
  events: PropTypes.object.isRequired,
  btnTypes: PropTypes.array,
  children: PropTypes.node,
  needUpload: PropTypes.bool,
  buttonText: PropTypes.string,
  swalTitle: PropTypes.string,
};

TLayout.panelMaster = panelMaster;
TLayout.rightNavBtn = rightNavBtn;

export default TLayout;
