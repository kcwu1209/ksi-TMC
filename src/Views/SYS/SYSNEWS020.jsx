/**
 * 程式名稱：系統公佈欄
 * 系統代號：SYSNEWS020
 * 作    者：Jin
 * 日    期：2024/10/11
 * 異動記錄：
 * Date        PG         Memo
 * ---------   ---------  -------------------------
 */
import { useState } from "react";
import QLayout from "../../Layout/Q_Layout";
import { useForm, Controller } from "react-hook-form";
import RadioGroup from "../../Component/Radio";
import Modal from "../../Component/Modal";
import { doQuOther } from "../../Common/Const";
import { newDeltaQuOther } from "../../assets/js/common";

const Index = () => {
  const progNo = "SYSNEWS020";
  const columnDefs = [
    {
      field: "NEWS_NO",
      width: "80px",
      header: "編號",
    },
    {
      field: "ISREAD_NA",
      width: "70px",
      header: "狀態",
    },
    {
      field: "NEWS_TITLE",
      width: "400px",
      header: "標題",
    },
    {
      field: "NEWS_CONTENT",
      width: "400px",
      header: "內容",
    },
    {
      field: "NEWS_DATE",
      width: "150px",
      header: "公告日期",
      type: "date",
    },
    {
      field: "CRT_USERNA",
      width: "100px",
      header: "管理員",
    },
  ];

  const btnTypes = [11];
  const masterHookForm = useForm();
  const [opData, setOpData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [selection, setSelection] = useState({});
  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const editRow = masterHookForm.watch("ediRow");
  const radioItems = [
    { DESC: "全部", KEY: "" },
    { DESC: "未讀", KEY: "0" },
    { DESC: "已讀", KEY: "1" },
  ];
  const decodeHtml = (str) => {
    const parser = new DOMParser();
    const decodedString = parser.parseFromString(str, "text/html").body
      .textContent;
    return decodedString;
  };
  const decodedNewsContent = decodeHtml(selection.NEWS_CONTENT);

  const events = {
    // 初始事件
    inited: (a_arg) => {
      a_arg.masterData.forEach((item) => {
        if (typeof item.NEWS_CONTENT === "string") {
          item.NEWS_CONTENT = decodeHtml(item.NEWS_CONTENT);
        }
      });
    },
    // 查詢事件
    searching: () => {},
    onDoubleClickRow: (a_arg) => {
      const l_delta = newDeltaQuOther(); // 假設這是一個通用的查詢函數
      l_delta.name = "READED"; // 指定查詢名稱
      l_delta.isShowMessage = false;

      // 設置查詢參數，將原本資料放入 oldRow
      l_delta.oldRow = {
        NEWS_NO: a_arg.NEWS_NO, // 取出被點選行的 NEWS_NO
        ISREAD: a_arg.ISREAD, // 保留原始 ISREAD 狀態
      };

      // 調用 doQuOther 發送查詢
      doQuOther(progNo, l_delta)
        .then(function (a_result) {
          const news_no = parseInt(a_result.no);

          // 找到對應的行，並更新 ISREAD 狀態
          if (a_arg.NEWS_NO === news_no) {
            // 這裡我們更新該行的 ISREAD 為 "1"
            a_arg.ISREAD = "1"; // 將 ISREAD 更新為 "1"
            a_arg.ISREAD_NA = "已讀"; // 更新顯示狀態
          }
        })
        .catch(function (error) {
          console.error("查詢失敗", error); // 處理查詢錯誤
        });
      setShowModal(true);
    },
  };

  return (
    <>
      <QLayout
        title={`系統公佈欄(SYSNEWS020)`}
        progNo={progNo}
        btnTypes={btnTypes}
        columnDefs={columnDefs}
        masterHookForm={masterHookForm}
        events={events}
        setOpData={setOpData}
        setRowData={setRowData}
        setSelection={setSelection}
      >
        <QLayout.panelMaster>
          <div className="grid grid-cols-12 mb-1 items-center">
            <div className="col-span-8 sm:col-span-8 md:col-span-9 lg:col-span-10 xl:col-span-10">
              <Controller
                control={masterHookForm.control}
                name="searchData.ISREAD"
                render={({ field: { onChange, value } }) => (
                  <>
                    <RadioGroup
                      items={radioItems}
                      selectedValue={value}
                      onSelectedValue={onChange}
                    />
                  </>
                )}
              />
            </div>
          </div>
        </QLayout.panelMaster>
      </QLayout>
      {/* 本元件客製Modal，QLayout中未定義 */}
      <Modal
        show={showModal}
        setShow={setShowModal}
        title={`${selection.NEWS_NO}. ${selection.NEWS_TITLE}`}
        onClose={() => setShowModal(false)}
        cancel={() => setShowModal(false)}
        submit={() => {
          setShowModal(false);
        }}
      >
        <div className="flex flex-col gap-5">
          <div className="title-control">{`公告日期: ${selection.NEWS_DATE}`}</div>
          <div>
            {decodedNewsContent
              .replace(/\n/g, "^")
              .split("^")
              .map((line, index) => (
                <div key={index}>
                  {line.split(" ").map((word, wordIndex) => (
                    <span key={wordIndex}>
                      {word}
                      {wordIndex < line.split(" ").length - 1 && <>&nbsp;</>}
                    </span>
                  ))}
                  <br />
                </div>
              ))}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Index;
