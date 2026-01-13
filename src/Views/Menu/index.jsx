import React from 'react';
import Menu from "../../Component/Menu";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faCircleInfo as OpIcon } from '@fortawesome/free-solid-svg-icons'

const MenuIcon = <FontAwesomeIcon icon={faBars} className='left mr-2' />;
const OptionIcon = <FontAwesomeIcon icon={OpIcon} className="text-[#8786c0]" />;


const Index = () => {

    const items = [
        {
            label: "option名稱111111",
            icon: OptionIcon,
            url: "/Modal",
            function: () => alert("test11"),
            type: "url",
        },
        {
            label: "option名稱2222",
            icon: OptionIcon,
            url: "",
            function: () => alert("test~~"),
            type: "func",
        },
        {
            label: "option名稱333",
            icon: OptionIcon,
            url: null,
            function: null,
            type: "url",
        },
    ]

    return (
        <>
            <div className="flex flex-wrap gap-5">
                <Menu btntext="Menu" icon={MenuIcon} data={items} />
                <Menu btntext="Menu" icon={MenuIcon} data={items} position="right" />
            </div>
            <div className="mt-8 ">
                <h2>1.引入方式</h2>
                <div className="text-lg ml-4 mb-4">
                    import Menu from "../../Component/Menu";
                </div>

                <h2>2.元件宣告</h2>
                <div className="text-lg ml-4 mb-4">
                    {` <Menu {...MenuProps} />`}
                </div>

                <h2>3.Props</h2>

                <div className="text-lg whitespace-pre-wrap ml-4 mb-2">
                    {`
                Menu.propTypes = {
                    btntext: PropTypes.any,   (Menu文字)
                    icon: PropTypes.element,  (Menu Icon element)
                    position: PropTypes.oneOf(['left', 'right']), (開啟方向 預設left)
                    data: PropTypes.arrayOf(  (Menu Array of Object)
                      PropTypes.shape({
                        label: PropTypes.string.isRequired,  (顯示文字)
                        icon: PropTypes.element,             (Icon element)
                        url: PropTypes.string,               (url 路徑)
                        function: PropTypes.func,            (function)
                        type: PropTypes.oneOf(               (使用url 或是 function)
                            ['url', 'func']).isRequired    
                      })).isRequired    
                  };
                  `}
                </div>

                <h2>4.使用說明</h2>
                <div className="text-lg ml-4 mb-4 whitespace-pre-wrap">
                    {`1. data 需要指定 type 才能正確觸發點擊事件

data 陣列範例:
                    const items = [
                        {
                            label: "option名稱111111",
                            icon: OptionIcon,
                            url: "/Modal",
                            function: () => alert("test11"),
                            type: "url",
                        },....              
                    ]`}
                </div>

            </div>
        </>


    );


}

export default Index;