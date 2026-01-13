import { useState } from 'react';
import MLayout from "../../Layout/M_Layout";
import swal from '../../Common/SweetAlert'
import Input from '../../Component/Input';
import { useForm, Controller } from 'react-hook-form'
import { DatePicker } from "../../Component/Calendar";
import RadioGroup from '../../Component/Radio';
import { ErrorIcon } from '../../Component/UtilityComponent';
import { doQuOther, doRefreshOpData } from "../../Common/Const";
import { newDeltaQuOther } from '../../assets/js/common'
import { KsiEnum } from '../../Common/Config';

const Index = () => {

    //說明
    // 1. api路徑設定目前在 "src/Common/Const.js  調整BASEURL "
    // 2. 編輯頁 及 搜尋頁 是使用 react hook form  (https://react-hook-form.com/)
    //    用原生原件可以不用Controller 這部分可以自行查詢 react hook form 的使用方法
    // 3. 要操作 編輯 或 查詢欄位 使用  react hook form =>  
    //    取資料 => getValues("editRow") 可以取到整個物件  ,  設定資料 =>  setValue("searchData") or reset() 可以reset formstate (詳細請參考官方文件)
    // 4. btnTypes 因為之前定義在MVC index Action 所以目前先自己傳入 數字比照後端 NavBtn Enum
    // 5. 有些元件因配合 國興前端的操作 及 後端API 資料屬性 所以程式有做些微調整 

    //(必要)  1. axios 會使用 (/api/api${progNo}/init)  程式代碼 傳入Mlayout元件
    const progNo = "SBD0103F";

    //(必要)  2. 定義Grid欄位內容  傳入Mlayout元件
    const columnDefs = [

        {
            field: 'ID',
            width: '65px',
            header: '編號',

        },
        {
            field: 'SEQUENCE',
            width: '80px',
            header: '順序',

        },
        {
            field: 'LANG_TEXT',
            width: '100px',
            header: '語系',
        },
        {
            field: 'TITLE',
            width: '150px',
            header: '標題',
        },
        {
            field: 'VALID_SDATE',
            width: '150px',
            header: '有效日期(起)',
        },
        {
            field: 'VALID_EDATE',
            width: '150px',
            header: '有效日期(迄)',
        },
    ]
    //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum 
    const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8, 11, 12];
    //(必要)  4. panelMaster hookform 傳入Mlayout元件
    const masterHookForm = useForm();
    //(必要)  5. searchMaster hookform 傳入Mlayout元件
    const searchHookForm = useForm();


    // (選) 目前opData (object) 傳入MLayout setOpData props
    const [opData, setOpData] = useState([]);
    // (選) 目前ksi status (KsiEnum.status)   set方法必須傳入MLayout setStatus props
    const [status, setStatus] = useState(KsiEnum.status.browse);
    // (選) 目前tableRowData (目前這頁的grid陣列資料 不共享Mlayout裡的rowdata)  set方法必須傳入MLayout setRowData props
    const [rowData, setRowData] = useState([]);
    // (選) 目前選中的RowData (該筆資料object 不共享Mlayout裡的selection)  set方法必須傳入MLayout setSelection props
    const [selection, setSelection] = useState({});
    // (選) 廣播事件 
    const events = {
        scrolled: (a_arg) => {
            console.log("scrolled", a_arg)
        },
        inited: (a_arg) => {
            a_arg.masterData.forEach(x => {
                x.VALID_SDATE = `${x.VALID_SDATE.slice(0, 3)}-${x.VALID_SDATE.slice(3, 5)}-${x.VALID_SDATE.slice(5)}`
                x.VALID_EDATE = `${x.VALID_EDATE.slice(0, 3)}-${x.VALID_EDATE.slice(3, 5)}-${x.VALID_EDATE.slice(5)}`
            });

            //(範例) doQuOther
            // let l_delta = newDeltaQuOther();
            // l_delta.name = "GET_Itinerary_EditVOLUNTEER";
            // l_delta.oldRow['DITINERARYDATE_ID'] = '3094';
            // l_delta.oldRow['DITINERARY_DATE_CE'] = '20231120';
            // l_delta.oldRow['TIMETYPE'] = '0';
            // doQuOther("SBD0305F", l_delta)
            //     .then(data => {
            //         console.log(data);
            //     })
            //     .catch(error => {
            //         console.log(error);
            //     });

        },
        searching: (a_arg) => {

            a_arg.async = true;

            swal.fire({
                title: "searching 確定要查詢?",
                showCancelButton: true,
                icon: "info"
            }).then((res) => {
                if (!res.value) {
                    a_arg.cancel = true;
                    a_arg.message = "searching 測試取消訊息";
                }
                Promise.resolve(a_arg.defer);
            })
        },
        /**
         * 
         * @param {Array} a_arg 
         */
        searched: (a_arg) => {

            if (a_arg.masterData.length === 0) {
                swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
                return;
            }

            a_arg.masterData.forEach(x => {
                x.VALID_SDATE = `${x.VALID_SDATE.slice(0, 3)}-${x.VALID_SDATE.slice(3, 5)}-${x.VALID_SDATE.slice(5)}`
                x.VALID_EDATE = `${x.VALID_EDATE.slice(0, 3)}-${x.VALID_EDATE.slice(3, 5)}-${x.VALID_EDATE.slice(5)}`
            });

            // (範例) RefreshOpData 方法
            doRefreshOpData(progNo, ["LANG_TYPE"], setOpData, events);
        },
        doRefreshOpDataed: (a_arg) => {
            console.log(a_arg);
        },
        searched_error: (a_arg) => {
            swal.fire("searched_error", "", "warning");
        },
        posting: (a_arg) => {
            a_arg.newRow.VALID_SDATE = a_arg.newRow.VALID_SDATE.replaceAll("-", "");
            a_arg.newRow.VALID_EDATE = a_arg.newRow.VALID_EDATE.replaceAll("-", "");
        },
        posted: (a_arg) => {
            a_arg.newRow.VALID_SDATE = `${a_arg.newRow.VALID_SDATE.slice(0, 3)}-${a_arg.newRow.VALID_SDATE.slice(3, 5)}-${a_arg.newRow.VALID_SDATE.slice(5)}`
            a_arg.newRow.VALID_EDATE = `${a_arg.newRow.VALID_EDATE.slice(0, 3)}-${a_arg.newRow.VALID_EDATE.slice(3, 5)}-${a_arg.newRow.VALID_EDATE.slice(5)}`
            //a_arg.isShowMessage = false;
            //swal.fire("posted 事件", "", "info");
        },
        Inserting: (a_arg) => {

        },
        inserted: () => {
            swal.fire("inserted", "", "info");
        },
        edited: (a_arg) => {
            console.log("edited", a_arg)
            // swal.fire("edited", "", "info");
        },
        posted_error: (a_arg) => {
            //swal.fire("posted 事件", "", "error");
        },
        deleting: (a_arg) => {
            a_arg.async = true;

            swal.fire({
                title: "deleting 取消可停止delete動作",
                showCancelButton: true,
                icon: "info"
            }).then((res) => {
                if (!res.value) {
                    a_arg.cancel = true;
                    a_arg.message = "deleting 測試取消訊息";
                }
                Promise.resolve(a_arg.defer);
            })

        },
        deleted: (a_arg) => {
            //a_arg.isShowMessage = false;
            //a_arg.msg = "ok";
            swal.fire("deleted 事件", "", "info");
        },
        copying: (a_arg) => {
            a_arg.async = true;

            swal.fire({
                title: "copying 取消可停止copy動作",
                showCancelButton: true,
                icon: "info"
            }).then((res) => {
                if (!res.value) {
                    a_arg.cancel = true;
                    a_arg.message = "copying 測試取消訊息";
                }
                Promise.resolve(a_arg.defer);
            })
        },
        copyed: (a_arg) => {
            console.log(a_arg)
        }
    }


    //(範例)可以使用watch 取得最新editRow的資料  如要當成像是state 傳遞到元件 像DatePicker的 min max
    // const validSDate = masterHookForm.watch("editRow.VALID_SDATE");
    // const validEDate = masterHookForm.watch("editRow.VALID_EDATE");


    //自定義方法 可參考 四種選擇宣告的state可以取到的資料
    const customBtn = () => {
        if (status === KsiEnum.status.browse) {
            console.log(rowData);
            alert(JSON.stringify(selection));
        } else {
            let a = JSON.stringify(masterHookForm.getValues("editRow"))
            alert(a);
        }
    }



    return (
        <>
            <MLayout title={`最新消息`} progNo={progNo} btnTypes={btnTypes} columnDefs={columnDefs} masterHookForm={masterHookForm} searchHookForm={searchHookForm}
                events={events} setOpData={setOpData} setStatus={setStatus} setRowData={setRowData} setSelection={setSelection}>
                {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
                <MLayout.rightNavBtn>
                    {
                        <div className={`btn-section w-full sm:w-1/2 md:w-1/5 lg:w-1/6 xl:w-1/12`}>
                            <button className={`web-btn btn-main`} onClick={() => { events.doSearch() }}  >
                                <span>自定義</span>
                            </button>
                        </div>
                    }

                </MLayout.rightNavBtn>

                {/* 編輯的Panel 會渲染在編輯頁 */}
                <MLayout.panelMaster>
                    <Controller
                        control={masterHookForm.control}
                        name="editRow.ID"
                        render={({ field: { value, onChange } }) => (
                            <div className='flex flex-wrap form-group'>
                                <div className=' w-full md:w-1/6 control-title'>
                                    <label className={`control-label `}>代碼</label>
                                </div>
                                <div className=' w-full md:w-5/6'>
                                    <Input value={value ?? ''} setValue={onChange} type="text" disabled={true} />
                                </div>
                            </div>
                        )}
                    />
                    <Controller
                        control={masterHookForm.control}
                        name="editRow.TITLE"
                        rules={{ required: { value: true, message: "【標題】不可空白!" }, maxLength: { value: 15, message: "超過15字" } }}
                        render={({ field: { onChange, value }, fieldState: { error } }) => (
                            <div className='flex flex-wrap form-group'>
                                <div className=' w-full md:w-1/6 control-title'>
                                    <ErrorIcon error={error} />
                                    <label className={`control-label required-label`}>標題</label>
                                </div>
                                <div className=' w-full md:w-5/6'>
                                    <Input value={value ?? ''} setValue={onChange} type="text" placeholder="標題" />
                                </div>
                            </div>
                        )}
                    />
                    <div className='flex flex-wrap form-group'>
                        <Controller
                            control={masterHookForm.control}
                            name="editRow.SEQUENCE"
                            rules={{ required: { value: true, message: "【順序】不可空白!" } }}
                            render={({ field: { onChange, value }, fieldState: { error } }) => (
                                <>
                                    <div className='w-full md:w-1/6 control-title'>
                                        <ErrorIcon error={error} />
                                        <label className='control-label required-label'> 順序</label>
                                    </div>
                                    <div className='w-full md:w-1/6 flex flex-nowrap'>
                                        <Input value={value ?? ''} setValue={onChange} type="number" placeholder="順序" />
                                    </div>

                                </>
                            )}
                        />
                        <Controller
                            control={masterHookForm.control}
                            name="editRow.VALID_SDATE"
                            rules={{
                                required: { value: true, message: "【有效日期(起)】不可空白!" },
                                validate: (v) => {
                                    if (masterHookForm.getValues("editRow.VALID_EDATE") && masterHookForm.getValues("editRow.VALID_EDATE") < v) {
                                        return "【有效日期(起)】不可大於 訖"
                                    }
                                }, deps: ["editRow.VALID_EDATE"]
                            }}

                            render={({ field: { onChange, value }, fieldState: { error } }) => (
                                <>
                                    <div className='w-full md:w-1/6 control-title'>
                                        <ErrorIcon error={error} />
                                        <label className='control-label required-label'>  有效日期(起)</label>
                                    </div>
                                    <div className='w-full md:w-1/6'>
                                        <DatePicker value={value ?? ''} setValue={onChange} locale={"tw"} ></DatePicker>
                                    </div>

                                </>

                            )}
                        />
                        <Controller
                            control={masterHookForm.control}
                            name="editRow.VALID_EDATE"
                            rules={{
                                required: { value: true, message: "【有效日期(訖)】不可空白!" }, validate: (v) => {
                                    if (masterHookForm.getValues("editRow.VALID_SDATE") && masterHookForm.getValues("editRow.VALID_SDATE") > v) {
                                        return "【有效日期(訖)】不可小於 起"
                                    }
                                }, deps: ["editRow.VALID_SDATE"]
                            }}
                            render={({ field: { onChange, value }, fieldState: { error } }) => (
                                <>
                                    <div className='w-full md:w-1/6 control-title'>
                                        <ErrorIcon error={error} />
                                        <label className='control-label required-label'>  有效日期(訖)</label>
                                    </div>
                                    <div className='w-full md:w-1/6'>
                                        <DatePicker value={value ?? ''} setValue={onChange} locale={"tw"} ></DatePicker>
                                    </div>

                                </>

                            )}
                        />

                    </div>

                    <Controller
                        control={masterHookForm.control}
                        name="editRow.LANG"
                        rules={{ required: { value: true, message: "【語系】不可空白!" } }}
                        render={({ field: { onChange, value }, fieldState: { error } }) => (
                            <div className='flex flex-wrap form-group'>
                                <div className=' w-full md:w-1/6 control-title'>
                                    <ErrorIcon error={error} />
                                    <label className='control-label required-label'> 語系</label>
                                </div>
                                <div className='w-full md:w-2/6'>
                                    <RadioGroup items={opData.LANG_TYPE} selectedValue={value} onSelectedValue={onChange} disabled={status === KsiEnum.status.edit} />
                                </div>

                            </div>
                        )}
                    />

                    <Controller
                        control={masterHookForm.control}
                        name="editRow.CONTENT"
                        rules={{ required: { value: true, message: "【內容)】不可空白!" } }}
                        render={({ field: { onChange, value }, fieldState: { error } }) => (
                            <div className='flex flex-wrap form-group'>
                                <div className='w-full md:w-1/6 control-title'>
                                    <ErrorIcon error={error} />
                                    <label className='control-label required-label'> 內容</label>
                                </div>
                                <div className='w-full md:w-5/6'>
                                    <textarea value={!value ? "" : value} onChange={onChange} rows={30} style={{ width: "100%" }}></textarea>

                                </div>

                            </div>

                        )}
                    />

                </MLayout.panelMaster>

                {/* 查詢的Search Panel 會渲染在Modal裡面 */}
                <MLayout.panelSearch>
                    <div className=' w-[200px] md:w-[500px]'>
                        <Controller
                            control={searchHookForm.control}
                            name="searchData.TITLE"
                            render={({ field: { onChange, value } }) => (
                                <div className='flex flex-wrap form-group'>
                                    <div className=' w-full md:w-1/3 control-title pr-4'>
                                        <label className={`control-label required-label`}> 標題</label>
                                    </div>
                                    <div className=' w-full md:w-1/3'>
                                        <Input value={value ?? ''} setValue={onChange} type="text" />
                                    </div>

                                </div>
                            )}
                        />

                        <Controller
                            control={searchHookForm.control}
                            name="searchData.SEQUENCE"
                            render={({ field: { onChange, value } }) => (
                                <>
                                    <div className='flex flex-wrap form-group'>
                                        <div className='w-full md:w-1/3 control-title  pr-4'>
                                            <label className='control-label required-label'> 順序</label>
                                        </div>

                                        <div className='w-full md:w-1/3'>
                                            <Input value={value ?? ''} setValue={onChange} type="number" />
                                        </div>
                                    </div>

                                </>
                            )}
                        />
                    </div>
                </MLayout.panelSearch>

            </MLayout>
        </>
    );
}





export default Index;