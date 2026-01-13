import { useState } from "react";
import { DatePicker, TimePicker, DateRangePicker, DateTimePicker } from "../../Component/Calendar";
import Input from "../../Component/Input"


const Index = () => {
    const [sdate, setsDate] = useState('20240518');
    const [sdatetw, setsDatetw] = useState('1130518');
    const [edate, seteDate] = useState("");
    const [edatetw, seteDatetw] = useState("");


    const [dateRange, setDateRange] = useState(['', '']);
    const [dateRangetw, setDateRangetw] = useState(['', '']);
    const [readOnly, setreadOnly] = useState(false);
    const [disabled, setdisabled] = useState(false);
    const [time, setTime] = useState("");

    const [minDate, setMinDate] = useState("");
    const [maxDate, setMaxDate] = useState("");

    const [DatetimePS, setDatetimePS] = useState("");

    const [DatetimePE, setDatetimePE] = useState("");

    return (
        <>
            <div className="w-full">
                <div className="flex flex-wrap gap-1 items-center">
                    <h3 className="w-full">DatePicker 西元</h3>
                    <div className=" sm:w-1/3 md:w-1/6  lg:w-1/6  xl:w-1/6 2xl:w-[calc(100%/8)] ">
                        <label className="block">起始  </label>
                        <DatePicker value={sdate} setValue={setsDate} max={edate} placeholder={"起始時間"}
                            readonly={readOnly} disabled={disabled} onChange={(v) => console.log(v)} />
                    </div>
                    <div className=" sm:w-1/3 md:w-1/6  lg:w-1/6  xl:w-1/6 2xl:w-[calc(100%/8)] ">
                        <label className="block">結束</label>
                        <DatePicker value={edate} setValue={seteDate} min={sdate} placeholder={"結束時間"} readonly={readOnly} disabled={disabled}
                        />
                    </div>
                    <span>Value =  {sdate} ~ {edate}</span>
                </div>
                <div className="flex flex-wrap gap-1 items-center">
                    <h3 className="w-full">DatePicker tw</h3>
                    <div className=" sm:w-1/3 md:w-1/6  lg:w-1/6  xl:w-1/6 2xl:w-[calc(100%/8)] ">
                        <label className="block">起始</label>
                        <DatePicker value={sdatetw} setValue={setsDatetw} placeholder={"起始時間"} locale="tw" max={edatetw} disabled={disabled}
                        />
                    </div>
                    <div className=" sm:w-1/3 md:w-1/6  lg:w-1/6  xl:w-1/6 2xl:w-[calc(100%/8)] ">
                        <label className="block">結束</label>
                        <DatePicker value={edatetw} setValue={seteDatetw} min={sdatetw} placeholder={"結束時間"} readonly={readOnly} disabled={disabled} locale="tw"
                        />
                    </div>
                    <span>Value =  {sdatetw} ~ {edatetw}</span>
                </div>


                <div className="mt-5 flex flex-wrap items-center">
                    <h3 className="w-full"> DateRangePicker</h3>

                    <div className="w-full flex flex-wrap">
                        <label>min<Input value={minDate} setValue={setMinDate} type="text"></Input></label>
                        <label>max<Input value={maxDate} setValue={setMaxDate} type="text"></Input></label>
                    </div>

                    <div className=" sm:w-full md:w-1/2  lg:w-1/2  xl:w-1/3 2xl:w-[calc(100%/6)] mt-1">
                        <DateRangePicker value={dateRange} setValue={setDateRange} placeholder={"yyyy/mm/dd ~ yyyy/mm/dd"} readonly={readOnly} disabled={disabled}
                            min={minDate} max={maxDate} onChange={(d) => { alert(d) }} />
                    </div>
                    <span>Value = {dateRange[0]} ~ {dateRange[1]} </span>

                </div>



                <div className="mt-5 flex flex-wrap items-center">
                    <h3 className="w-full"> DateRangePicker TW</h3>

                    <div className=" sm:w-full md:w-1/2  lg:w-1/2  xl:w-1/3 2xl:w-[calc(100%/6)] mt-1">
                        <DateRangePicker value={dateRangetw} setValue={setDateRangetw} placeholder={"yyyy/mm/dd ~ yyyy/mm/dd"} readonly={readOnly} disabled={disabled}
                            min={minDate} max={maxDate} onChange={(d) => { alert(d) }} locale="tw" />
                    </div>
                    <span>Value = {dateRangetw[0]} ~ {dateRangetw[1]} </span>

                </div>


                <div className="flex flex-wrap gap-1 mt-3 items-center">
                    <h3 className="w-full">TimePicker</h3>
                    <div className=" sm:w-1/3 md:w-1/6  lg:w-1/6  xl:w-1/6 2xl:w-[calc(100%/8)] ">
                        <TimePicker value={time} setValue={setTime} readonly={readOnly} disabled={disabled} placeholder={"時間"} onChange={(t) => alert(t)} />
                    </div>
                    <span>Value = {time}</span>
                </div>


                <div className="flex flex-wrap gap-1 mt-3 items-center">
                    <h3 className="w-full">DateTimePicker</h3>
                    <div className=" w-full sm:w-1/2 md:w-1/5  lg:w-1/4  xl:w-1/6 2xl:w-[calc(100%/8)] ">
                        <label className="block">起始  </label>
                        <DateTimePicker value={DatetimePS} setValue={setDatetimePS} readonly={readOnly} disabled={disabled}
                            max={DatetimePE}
                        />
                    </div>
                    <div className=" w-full  sm:w-1/2 md:w-1/5  lg:w-1/4  xl:w-1/6 2xl:w-[calc(100%/8)] ">
                        <label className="block">結束  </label>
                        <DateTimePicker value={DatetimePE} setValue={setDatetimePE} readonly={readOnly} disabled={disabled}
                            min={DatetimePS}
                        />
                    </div>
                    <span>Value = {DatetimePS} ~ {DatetimePE}</span>
                </div>


                <div className="mt-5 flex gap-2">
                    <label >
                        <input type="checkbox" onChange={() => setreadOnly(!readOnly)} /> readOnly
                    </label>
                    <label >
                        <input type="checkbox" onChange={() => setdisabled(!disabled)} /> disabled
                    </label>

                </div>

            </div>


            <div>
                <h2>1.引入方式</h2>
                <div className="text-lg ml-4 mb-4">
                    {`import { DatePicker, TimePicker, DateRangePicker } from "../../Component/Calendar";`}
                </div>

                <h2>2.元件宣告</h2>
                <div className="text-lg ml-4 mb-4 whitespace-pre-wrap">
                    {`1. <DatePicker {...Props} />
2. <DateRangePicker {...Props} />
3. <TimePicker {...Props} />
          `}
                </div>

                <h2>3.Props</h2>

                <div className="text-lg whitespace-pre-wrap ml-4 mb-2">
                    {` 
1.DatePicker
DatePicker.propTypes = {
    value: PropTypes.string,            (值 格式 yyyy-dd-dd)
    setValue: PropTypes.func.isRequired (setState)
    onChange: PropTypes.func,           (onChange事件)
    min: PropTypes.string,              (最小日期 格式 yyyy-mm-dd)
    max: PropTypes.string,              (最大日期 格式 yyyy-mm-dd)
    placeholder: PropTypes.string,      (placeholder)
    locale: PropTypes.oneOf(['tw']),    ('tw' = 民國年)
    readonly: PropTypes.bool,           (是否唯獨)
    disabled: PropTypes.bool            (是否禁用)
};

2.DateRangePicker
DateRangePicker.propTypes = {
    value: PropTypes.arrayOf(PropTypes.string), (值 長度2的陣列  ['2024-03-03','2024-08-08'])
    setValue: PropTypes.func.isRequired         (setState)
    onChange: PropTypes.func,                   (onChange事件)
    min: PropTypes.string,                      (最小日期 格式 yyyy-mm-dd)
    max: PropTypes.string,                      (最大日期 格式 yyyy-mm-dd)
    placeholder: PropTypes.string,              (placeholder)
    locale: PropTypes.oneOf(['tw']),            ('tw' = 民國年)
    readonly: PropTypes.bool,                   (是否唯獨)
    disabled: PropTypes.bool                    (是否禁用)
};

3.TimePicker
TimePicker.propTypes = {                   
    value: PropTypes.string,                 (值 格式 hh:mm:ss)
    setValue: PropTypes.func.isRequired      (setState)
    onChange: PropTypes.func,                (onChange事件)
    placeholder: PropTypes.string,           (placeholder)
    readonly: PropTypes.bool,                (是否唯獨)
    disabled: PropTypes.bool                 (是否禁用)
};
              `}
                </div>

                <h2>4.使用說明</h2>
                <div className="text-lg ml-4 mb-4 whitespace-pre-wrap">
                    {`1. value日期格式都是 yyyy-mm-dd  
2. 年份下拉選單 會顯示目前年份上下總共20年(可以在元件程式內調整 calendarSetting.selectYearsRange)
3. 民國年的元件 min max 也要傳入民國年日期
`}
                </div>
            </div>
        </>




    );


}

export default Index;