import React, { useEffect, useState } from 'react';
import DropDown from "../../Component/DropDown";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleInfo as OpIcon } from '@fortawesome/free-solid-svg-icons'
import Input from "../../Component/Input";
import { faker } from '@faker-js/faker';

const OptionIcon = <FontAwesomeIcon icon={OpIcon} className="text-[#8786c0]" />;

const items1 = [];
const items2 = [];
for (let i = 0; i < 13; i++) {
    const name = faker.location.country();
    items1.push({
        DESC: name,
        KEY: (i + 1).toString(),
        icon: OptionIcon,
    })
}


for (let i = 0; i < 30; i++) {
    const name = faker.animal.dog();
    items2.push({
        DESC: name,
        KEY: (i + 1).toString(),
        icon: null,
    })
}

items1.push({
    DESC: "中文測試",
    KEY: "889",
    icon: null,
})

items2.push({
    DESC: "中文測試",
    KEY: "889",
    icon: null,
})


const Index = () => {

    const [value, setValue] = useState();
    const [disabled, setdisabled] = useState(false);
    const [clearable, setclearable] = useState(false);
    const [filterable, setfilterable] = useState(false);
    const [multiple, setmultiple] = useState();
    const [size, setSize] = useState("");
    const [placeholder, setPlaceholder] = useState("");

    return (

        <>
            <div className="w-full mt-5">
                <span>Value = {value}</span>
                <div className="sm:w-full md:w-1/2  lg:w-1/3 xl:w-1/4 2xl:w-[calc(100%/5)] flex-1 ">
                    Single
                    <DropDown value={value} setValue={setValue} onChange={(v) => { alert(v) }} size={size ? parseInt(size) : 0} data={items1} placeholder={placeholder}
                        disabled={disabled} clearable={clearable} filterable={filterable} />
                </div>


                <div className=" mt-5 ">
                    <span>Value = {Array.isArray(multiple) ? multiple.join(',') : multiple}</span>
                    <div className="sm:w-full md:w-1/2  lg:w-1/3 xl:w-1/4 2xl:w-[calc(100%/5)] flex-1 ">
                        Multiple
                        <DropDown value={multiple} setValue={setmultiple} onChange={(v) => { alert(v) }} size={size ? parseInt(size) : 0} data={items2} placeholder={placeholder} multiple
                            disabled={disabled} clearable={clearable} filterable={filterable} />
                    </div>
                </div>


                <div className="mt-5 flex gap-2">
                    <label >
                        <input type="checkbox" onChange={() => setdisabled(!disabled)} /> disabled
                    </label>
                    <label >
                        <input type="checkbox" onChange={() => setclearable(!clearable)} /> clearable
                    </label>
                    <label >
                        <input type="checkbox" onChange={() => setfilterable(!filterable)} /> filterable
                    </label>
                </div>


                <div className='mt-2'>
                    <label >
                        Size  <Input value={size} setValue={setSize} type="number" />
                    </label>

                    <label >
                        placeholder  <Input value={placeholder} setValue={setPlaceholder} type="text" />
                    </label>

                </div>
            </div>


            <div className="mt-8 ">
                <h2>1.引入方式</h2>
                <div className="text-lg ml-4 mb-4">
                    import DropDown from "../../Component/DropDown";
                </div>

                <h2>2.元件宣告</h2>
                <div className="text-lg ml-4 mb-4">
                    {`<DropDown {...DropDownProps} />`}
                </div>

                <h2>3.Props</h2>

                <div className="text-lg whitespace-pre-wrap ml-4 mb-2">
                    {` 
               DropDown.propTypes = {
                value: PropTypes.oneOfType([     (值) (多選為陣列)
                    PropTypes.string,
                    PropTypes.number,
                    PropTypes.arrayOf(
                        PropTypes.oneOfType([
                            PropTypes.string,
                            PropTypes.number,
                        ])
                    )
                ]),              
                setValue: PropTypes.func.isRequired,     (setState)
                onChange: PropTypes.func,                (onChange事件)
                data: PropTypes.arrayOf(                 (下拉選項陣列)
                    PropTypes.shape({
                        label: PropTypes.string.isRequired,
                        value: PropTypes.oneOfType([
                            PropTypes.string,
                            PropTypes.number
                        ]).isRequired,
                        icon: PropTypes.element,
            
                    })).isRequired,
                placeholder: PropTypes.string,       
                size: PropTypes.number,       (下拉選單一頁顯示多少選項，scroll bar)
                multiple:PropTypes.bool,      (是否多選)
                filterable:PropTypes.bool,    (是否有查詢功能)
                clearable:PropTypes.bool,     (是否有清除功能)
                disabled:PropTypes.bool       (是否禁用)
            };
                  `}
                </div>

                <h2>4.使用說明</h2>
                <div className="text-lg ml-4 mb-4 whitespace-pre-wrap">
                    {`1. value prop 多選時為陣列
`}
                </div>

            </div>
        </>


    );


}

export default Index;