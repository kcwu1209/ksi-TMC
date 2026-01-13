import React from 'react'
import Tab from "../../Component/Tab"
import ModalView from "../Modal"
import MenuView from "../Menu"
import InputView from "../Input"
import DatatableView from "../DataTable"
import CalendarView from "../Calendar"

const Index = () => {


    const items = [
        {
            title: "空白",
            children: ""
        },
        {
            title: "輸入元件",
            children: <InputView />
        },
        {
            title: "下拉Menu",
            children: <MenuView />
        },
        {
            title: "Modal",
            children: <ModalView />
        },
        {
            title: "Datatable",
            children: <DatatableView />
        },
        {
            title: "Calendar",
            children: <CalendarView />
        },
    ];



    return (

        <>
            <Tab item={items} duplicate />

            <div className="mt-8 ">
                <h2>1.引入方式</h2>
                <div className="text-lg ml-4 mb-4">
                    import Tab from "../../Component/Tab"
                </div>

                <h2>2.元件宣告</h2>
                <div className="text-lg ml-4 mb-4">
                    {` <Tab item={items} duplicate />`}
                </div>

                <h2>3.Props</h2>

                <div className="text-lg whitespace-pre-wrap ml-4 mb-2">
                    {`
            Tab.propTypes = {
                item: PropTypes.arrayOf(   (tab 每頁 tilte 跟 要顯示之元件)
                    PropTypes.shape({
                        title: PropTypes.string.isRequired,
                        children:PropTypes.any,
                        deletable:PropTypes.bool
                    })),
                duplicate:PropTypes.bool    (是否有複製功能)
            };
                  `}
                </div>

                <h2>4.使用說明</h2>
                <div className="text-lg ml-4 mb-4 whitespace-pre-wrap">
                    {`1. deletable 為 true時可刪除，被複製出來的頁籤預設 deletable = true`}
                </div>

            </div>



        </>

    );


}

export default Index;