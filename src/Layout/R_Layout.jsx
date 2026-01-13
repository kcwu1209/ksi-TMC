import { useEffect, useState, useContext } from "react";
import { Container, Title, ExportButtonGroup } from "./layout_component";
import LoadingSkelenton from "./loadingSkelenton";
import PropTypes from "prop-types";
import { COMMONREQUEST } from "../Common/Const";
import { _doExpXLS, _doPrint } from "./mylib";
import swal from "../Common/SweetAlert";
import React from "react";
import { LoadingContext } from "../Views/Shared/Layout";
import { nvl, findLabelByUrlInArray, isEmpty } from "../Common/Function";
import { useSelector } from "react-redux";

const panelMaster = ({ children }) => {
  return <div>{children}</div>;
};

const leftNavBtn = ({ children }) => {
  return <>{children}</>;
};

const rightNavBtn = ({ children }) => {
  return <>{children}</>;
};

const bottomRightNavBtn = ({ children }) => {
  return <>{children}</>;
};

/**
 * RLayout
 * @param {{progNo:string 程式代號,title:string 程式標題,
 * masterHookForm:import("react-hook-form").UseFormReturn panelMaster的ReactHookForm物件,setOpData:Function 設定opdate的SetState函式,
 * events:object 監聽事件,btnTypes:Array 要顯示的按鈕}} param0
 * @returns
 */

const RLayout = ({
  progNo = "",
  title = "",
  masterHookForm = {},
  setOpData = () => {},
  events = {},
  btnTypes = [],
  children,
}) => {
  //進入頁面loading
  const [loaded, setLoaded] = useState(false);
  const { showloading, setshowloading } = useContext(LoadingContext);

  const MenuState = useSelector((state) => state.menu); //選單資料
  const [sortTitle, setSortTitle] = useState(""); //排序後的tile
  /**
   * 渲染master
   * @returns React element
   */
  const renderPanelMaster = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === RLayout.panelMaster.name
    );
  };

  /**
   * 渲染自定義按鈕區塊
   * @returns React element
   */
  const renderLeftNavBtn = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === RLayout.leftNavBtn.name
    );
  };

  /**
   * 渲染自定義按鈕區塊
   * @returns React element
   */
  const renderRightNavBtn = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === RLayout.rightNavBtn.name
    );
  };

  /**
   * 渲染自定義按鈕區塊
   * @returns React element
   */
  const renderBottomRightNavBtn = () => {
    return React.Children.toArray(children).find(
      (child) => child.type.name === RLayout.bottomRightNavBtn.name
    );
  };

  //初始化
  useEffect(() => {
    const fetchInitData = () => {
      COMMONREQUEST(progNo)
        .get("/init")
        .then((response) => {
          masterHookForm.setValue("searchData", response.data.searchData);
          if (typeof setOpData == "function") {
            setOpData(response.data.opData);
          }
          //取得選單的title
          if (MenuState.menu.length > 0) {
            var menuTitle = findLabelByUrlInArray(MenuState.menu, progNo);
            setSortTitle(
              isEmpty(menuTitle) ? title : menuTitle + "(" + progNo + ")"
            );
          }

          //初始化事件
          events.inited(response.data);
        })
        .catch(() => {
          swal.fire({
            title: "載入程式初始設定時發生錯誤!",
            icon: "error",
          });
        })
        .finally(() => {
          setLoaded(true);
        });
    };

    fetchInitData();
  }, []);

  /**
   * 所有按鈕事件 會引用mylib.js 方法 ，組好各方法所需資料傳入
   * 傳入ExportButtonGroup做事件綁定
   */
  //列印時的error訊息
  const onError = (errors) => {
    let firstErrorMsg = Object.values(errors.searchData)[0]?.message;
    if (firstErrorMsg) swal.fire(firstErrorMsg, "", "error");
  };

  const btnEvents = {
    //匯出Excel
    doExpXls: () => {
      const searchData = masterHookForm.getValues("searchData");
      const onDoExpXls = () => {
        _doExpXLS(
          searchData,
          COMMONREQUEST(progNo),
          "XLS",
          events.expXLSing,
          events.expXlsedEvent,
          events.expXLSingError,
          setshowloading
        );
      };
      masterHookForm.handleSubmit(onDoExpXls, onError)();
    },
    //匯出Ods
    doExportODS: () => {
      const searchData = masterHookForm.getValues("searchData");
      const onDoExpXLS = () => {
        _doExpXLS(
          searchData,
          COMMONREQUEST(progNo),
          "ODS",
          events.expXLSing,
          events.expXlsedEvent,
          events.expXLSingError,
          setshowloading
        );
      };
      masterHookForm.handleSubmit(onDoExpXLS, onError)();
    },
    //預覽;另存Pdf
    doPrint: (printType) => {
      const searchData = masterHookForm.getValues("searchData");
      const onDoPrint = () => {
        _doPrint(
          searchData,
          COMMONREQUEST(progNo),
          printType,
          events.printing,
          events.printingError,
          events.printed,
          setshowloading
        );
      };
      masterHookForm.handleSubmit(onDoPrint, onError)();
    },
  };

  return loaded ? (
    <Container>
      <Title>{sortTitle}</Title>
      <div id="appFunction" className="w-full flex flex-wrap">
        {renderLeftNavBtn()}
        {renderRightNavBtn()}
      </div>
      <div className="w-full" id="panelMaster">
        {renderPanelMaster()}
      </div>
      <div className="w-full" id="panelFooter">
        <div className="grid grid-cols-6">
          <div className="col-span-3 flex justify-center whitespace-nowrap">
            <ExportButtonGroup btnTypes={btnTypes} btnEvents={btnEvents} />
            {renderBottomRightNavBtn()}
          </div>
        </div>
      </div>
    </Container>
  ) : (
    <LoadingSkelenton />
  );
};

RLayout.propTypes = {
  title: PropTypes.string,
  progNo: PropTypes.string.isRequired,
  masterHookForm: PropTypes.object,
  setOpData: PropTypes.func,
  events: PropTypes.object.isRequired,
  btnTypes: PropTypes.array,
  children: PropTypes.node,
};

RLayout.panelMaster = panelMaster;
RLayout.leftNavBtn = leftNavBtn;
RLayout.rightNavBtn = rightNavBtn;
RLayout.bottomRightNavBtn = bottomRightNavBtn;

export default RLayout;
