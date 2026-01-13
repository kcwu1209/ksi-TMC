import { DatePicker } from "../../Component/Calendar";
import DropDown from "../../Component/DropDown";
import RadioGroup from "../../Component/Radio";
import RLayout from "../../Layout/R_Layout";
import { useState } from "react";
import { useForm, Controller } from 'react-hook-form';
import { isEmpty } from "../../Common/Function";

/**
 * 
 * @param {String} val 
 * @param {Number} convertType 傳換類別(1:YYYMMDD->YYY-MM-DD;2:YYY-MM-DD->YYYMMDD)
 * @returns 
 */
const convertDateFormat = function (val = '', convertType = 1) {
    if (val) {
        if (convertType == 1) {
            let dateADVal = (parseInt(val) + 19110000).toString();
            return (parseInt(dateADVal.substring(0, 4)) - 1911).toString() + "-" + dateADVal.substring(4, 6) + "-" + dateADVal.substring(6, 8);
        }
        else if (convertType == 2) {
            let splitList = val.split('-');
            return splitList.join('');
        }
    }
    return val;
}

//按鈕種類:12:匯出、13:匯出Ods、15:預覽、另存Pdf
const Index = () => {

    //(必要)程式代碼
    const progNo = "SBD0407R";

    // (選) 目前opData 傳入RLayout setOpData props
    const [opData, setOpData] = useState({});
    //(必要) hookform
    const masterHookForm = useForm();

    //可以使用watch 取得最新selectType的資料
    const selectType = masterHookForm.watch("searchData.SELECTTYPE");

    /**
     * 初始後事件 inited
     */
    const onInited = () => {

    }

    // (選) 廣播事件
    const events = {
        inited: onInited,
        expXLSing: (a_arg) => {
            let Errmsg = "";
            const searchData = masterHookForm.getValues("searchData");
            if (searchData.SELECTTYPE == '1') {
                if (isEmpty(searchData.START_DATE)) {
                    Errmsg += "服務日期(起)不可空白!<br/>";
                }
                if (isEmpty(searchData.END_DATE)) {
                    Errmsg += "服務日期(迄)不可空白!<br/>";
                }
                if (!isEmpty(searchData.START_DATE) && !isEmpty(searchData.END_DATE)) {
                    if (searchData.END_DATE < searchData.START_DATE) {
                        Errmsg += "服務日期(迄)不可小於服務日期(起)!<br/>";
                    }
                }
            }
            else if (searchData.SELECTTYPE == '2') {
                if (isEmpty(searchData.START_DATE_WEEK)) {
                    Errmsg += "服務日期(起)不可空白!<br/>";
                }
                if (isEmpty(searchData.END_DATE_WEEK)) {
                    Errmsg += "服務日期(迄)不可空白!<br/>";
                }
                if (!isEmpty(searchData.START_DATE_WEEK) && !isEmpty(searchData.END_DATE_WEEK)) {
                    if (searchData.END_DATE_WEEK < searchData.START_DATE_WEEK) {
                        Errmsg += "服務日期(迄)不可小於服務日期(起)!<br/>";
                    }
                }
            }
            else {
                if (isEmpty(searchData.SELECT_YEAR)) {
                    Errmsg += "年份尚未填入!<br/>";
                }
                if (isEmpty(searchData.SELECT_MONTH)) {
                    Errmsg += "月份尚未填入!<br/>";
                }
            }

            if (Errmsg != "") {
                a_arg.message = Errmsg;
                a_arg.cancel = true;
            }
        },
        expXLSingError: (a_arg) => {

        },
        printing: (a_arg) => {
            let Errmsg = "";
            const searchData = masterHookForm.getValues("searchData");
            if (searchData.SELECTTYPE == '1') {
                if (isEmpty(searchData.START_DATE)) {
                    Errmsg += "服務日期(起)不可空白!<br/>";
                }
                if (isEmpty(searchData.END_DATE)) {
                    Errmsg += "服務日期(迄)不可空白!<br/>";
                }
                if (!isEmpty(searchData.START_DATE) && !isEmpty(searchData.END_DATE)) {
                    if (searchData.END_DATE < searchData.START_DATE) {
                        Errmsg += "服務日期(迄)不可小於服務日期(起)!<br/>";
                    }
                }
            }
            else if (searchData.SELECTTYPE == '2') {
                if (isEmpty(searchData.START_DATE_WEEK)) {
                    Errmsg += "服務日期(起)不可空白!<br/>";
                }
                if (isEmpty(searchData.END_DATE_WEEK)) {
                    Errmsg += "服務日期(迄)不可空白!<br/>";
                }
                if (!isEmpty(searchData.START_DATE_WEEK) && !isEmpty(searchData.END_DATE_WEEK)) {
                    if (searchData.END_DATE_WEEK < searchData.START_DATE_WEEK) {
                        Errmsg += "服務日期(迄)不可小於服務日期(起)!<br/>";
                    }
                }
            }
            else {
                if (isEmpty(searchData.SELECT_YEAR)) {
                    Errmsg += "年份尚未填入!<br/>";
                }
                if (isEmpty(searchData.SELECT_MONTH)) {
                    Errmsg += "月份尚未填入!<br/>";
                }
            }

            if (Errmsg != "") {
                a_arg.message = Errmsg;
                a_arg.cancel = true;
            }
        },
        printingError: (a_arg) => {

        }
    }

    return <RLayout title="每日/週/月訂單發票作廢明細表" progNo={progNo} masterHookForm={masterHookForm} events={events} setOpData={setOpData} btnTypes={[12, 13, 15]}>
        <RLayout.leftNavBtn>
            {
                <div className={`btn-section w-full sm:w-1/2 md:w-1/5 lg:w-1/6 xl:w-1/12`}>
                    <button className={`web-btn btn-main`} onClick={() => { alert('自定義Left') }}  >
                        <span>自定義Left</span>
                    </button>
                </div>
            }
        </RLayout.leftNavBtn>
        <RLayout.rightNavBtn>
            {
                <div className={`btn-section w-full sm:w-1/2 md:w-1/5 lg:w-1/6 xl:w-1/12`}>
                    <button className={`web-btn btn-main`} onClick={() => { alert('自定義Right') }}  >
                        <span>自定義Right</span>
                    </button>
                </div>
            }
        </RLayout.rightNavBtn>
        <RLayout.panelMaster>
            <form name="searchForm" role="form" className="form-horizontal">
                <div className='flex flex-wrap form-group'>
                    <div className='w-full'>
                        <Controller
                            control={masterHookForm.control}
                            name="searchData.SELECTTYPE"
                            render={({ field: { onChange, value } }) => (
                                <RadioGroup items={opData.QL_REPORTINTERVAL} selectedValue={value} onSelectedValue={onChange} />
                            )}
                        />
                    </div>
                </div>
                {
                    selectType == "1" ? <div>
                        <div className='flex flex-wrap form-group'>
                            <div className="w-full md:w-1/6">
                                <label className='control-label'>服務日期(起)</label>
                            </div>
                            <div className="w-full md:w-1/3">
                                <Controller
                                    control={masterHookForm.control}
                                    name="searchData.START_DATE"
                                    render={({ field: { onChange, value } }) => (
                                        <DatePicker value={convertDateFormat(value)} setValue={(v) => { onChange(convertDateFormat(v, 2)) }} locale="tw" />
                                    )}
                                />
                            </div>
                        </div>
                        <div className='flex flex-wrap form-group'>
                            <div className="w-full md:w-1/6">
                                <label className='control-label'>服務日期(迄)</label>
                            </div>
                            <div className="w-full md:w-1/3">
                                <Controller
                                    control={masterHookForm.control}
                                    name="searchData.END_DATE"
                                    render={({ field: { onChange, value } }) => (
                                        <DatePicker value={convertDateFormat(value)} setValue={(v) => { onChange(convertDateFormat(v, 2)) }} locale="tw" />
                                    )}
                                />
                            </div>
                        </div>
                    </div> : null
                }
                {
                    selectType == "2" ? <div>
                        <div className='flex flex-wrap form-group'>
                            <div className="w-full md:w-1/6">
                                <label className='control-label'>服務日期(起)</label>
                            </div>
                            <div className="w-full md:w-1/3">
                                <Controller
                                    control={masterHookForm.control}
                                    name="searchData.START_DATE_WEEK"
                                    render={({ field: { onChange, value } }) => (
                                        <DatePicker value={convertDateFormat(value)} setValue={(v) => { onChange(convertDateFormat(v, 2)) }} locale="tw" />
                                    )}
                                />
                            </div>
                        </div>
                        <div className='flex flex-wrap form-group'>
                            <div className="w-full md:w-1/6">
                                <label className='control-label'>服務日期(迄)</label>
                            </div>
                            <div className="w-full md:w-1/3">
                                <Controller
                                    control={masterHookForm.control}
                                    name="searchData.END_DATE_WEEK"
                                    render={({ field: { onChange, value } }) => (
                                        <DatePicker value={convertDateFormat(value)} setValue={(v) => { onChange(convertDateFormat(v, 2)) }} locale="tw" />
                                    )}
                                />
                            </div>
                        </div>
                    </div> : null
                }
                {
                    selectType == "3" ? <div>
                        <div className='flex flex-wrap form-group'>
                            <div className="w-full md:w-1/6">
                                <label className='control-label'>年份</label>
                            </div>
                            <div className="w-full md:w-1/3">
                                <Controller
                                    control={masterHookForm.control}
                                    name="searchData.SELECT_YEAR"
                                    render={({ field: { onChange, value } }) => (
                                        <DropDown value={value} setValue={onChange} data={opData.QL_GET_YEAR} />
                                    )}
                                />
                            </div>
                        </div>
                        <div className='flex flex-wrap form-group'>
                            <div className="w-full md:w-1/6">
                                <label className='control-label'>月份</label>
                            </div>
                            <div className="w-full md:w-1/3">
                                <Controller
                                    control={masterHookForm.control}
                                    name="searchData.SELECT_MONTH"
                                    render={({ field: { onChange, value } }) => (
                                        <DropDown value={value} setValue={onChange} data={opData.QL_GET_MON} />
                                    )}
                                />
                            </div>
                        </div>
                    </div> : null
                }
            </form>
        </RLayout.panelMaster>
    </RLayout>

}

export default Index;