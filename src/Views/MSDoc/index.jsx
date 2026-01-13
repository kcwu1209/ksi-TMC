import { useState } from 'react';
import MS_Layout from "../../Layout/MS_Layout";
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



    const progNo = "SBD0104F";


    const columnDefs = [

        {
            field: 'ID',
            width: '50px',
            header: '編號',

        },
        {
            field: 'SEQUENCE',
            width: '50px',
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

    const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8, 11, 12];

    const masterHookForm = useForm();
    const searchHookForm = useForm();


    const [opData, setOpData] = useState([]);
    const [status, setStatus] = useState(KsiEnum.status.browse);
    const [rowData, setRowData] = useState([]);
    const [selection, setSelection] = useState({});

    const events = {
        scrolled: (a_arg) => {

        },
        inited: (a_arg) => {
            a_arg.masterData.forEach(x => {
                x.VALID_SDATE = `${x.VALID_SDATE.slice(0, 3)}-${x.VALID_SDATE.slice(3, 5)}-${x.VALID_SDATE.slice(5)}`
                x.VALID_EDATE = `${x.VALID_EDATE.slice(0, 3)}-${x.VALID_EDATE.slice(3, 5)}-${x.VALID_EDATE.slice(5)}`
            });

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


        },
        doRefreshOpDataed: (a_arg) => {
            console.log(a_arg);
        },
        searched_error: (a_arg) => {
            swal.fire("searched_error", "", "warning");
        },
        Inserting: (a_arg) => {

        },
        inserted: () => {
            swal.fire("inserted", "", "info");
        },
        edited: (a_arg) => {
            // swal.fire("edited", "", "info");
        },
        posting: (a_arg) => {

            a_arg.newRow.VALID_SDATE = a_arg.newRow.VALID_SDATE.replaceAll("-", "");
            a_arg.newRow.VALID_EDATE = a_arg.newRow.VALID_EDATE.replaceAll("-", "");

            a_arg.async = true;

            swal.fire({
                title: "posting 確定要儲存?",
                showCancelButton: true,
                icon: "info"
            }).then((res) => {
                if (!res.value) {
                    a_arg.cancel = true;
                    a_arg.message = "posting 測試取消訊息";
                }
                Promise.resolve(a_arg.defer);
            })

        },
        posted: (a_arg) => {
            a_arg.newRow.VALID_SDATE = `${a_arg.newRow.VALID_SDATE.slice(0, 3)}-${a_arg.newRow.VALID_SDATE.slice(3, 5)}-${a_arg.newRow.VALID_SDATE.slice(5)}`
            a_arg.newRow.VALID_EDATE = `${a_arg.newRow.VALID_EDATE.slice(0, 3)}-${a_arg.newRow.VALID_EDATE.slice(3, 5)}-${a_arg.newRow.VALID_EDATE.slice(5)}`
            //a_arg.isShowMessage = false;
            //swal.fire("posted 事件", "", "info");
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



    const customBtn = () => {
        if (status === KsiEnum.status.browse) {
            console.log(rowData);
            alert(JSON.stringify(selection));
        } else {
            let a = JSON.stringify(masterHookForm.getValues("editRow"))
            alert(a);
        }
    }

    const isDisable = status === KsiEnum.status.browse;

    return (
        <>
            <MS_Layout title={`最新消息MS`} progNo={progNo} btnTypes={btnTypes} columnDefs={columnDefs} masterHookForm={masterHookForm} searchHookForm={searchHookForm}
                events={events} setOpData={setOpData} setStatus={setStatus} setRowData={setRowData} setSelection={setSelection}>
                {/* 自定義按鈕Panel 會渲染在固定的按鈕後 */}
                <MS_Layout.rightNavBtn>
                    {
                        <div className={`btn-section w-full sm:w-1/2 md:w-1/5 lg:w-1/6 xl:w-1/12`}>
                            <button className={`web-btn btn-main`} onClick={() => { events.doSearch() }}  >
                                <span>自定義</span>
                            </button>
                        </div>
                    }

                </MS_Layout.rightNavBtn>

                {/* 編輯的Panel 會渲染在編輯頁 */}
                <MS_Layout.panelMaster>
                    <Controller
                        control={masterHookForm.control}
                        name="editRow.TITLE"
                        rules={{ required: { value: true, message: "【標題】不可空白!" }, maxLength: { value: 15, message: "超過15字" } }}
                        render={({ field: { onChange, value }, fieldState: { error } }) => (
                            <div className='flex flex-wrap form-group'>
                                <div className='w-full md:w-1/6 control-title'>
                                    <ErrorIcon error={error} />
                                    <label className='control-label required-label'> 標題</label>
                                </div>
                                <div className=' w-full md:w-5/6'>
                                    <Input value={value ?? ''} setValue={onChange} type="text" placeholder="標題" disabled={isDisable} />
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
                                    <div className='w-full md:w-1/6'>
                                        <Input value={value ?? ''} setValue={onChange} type="number" placeholder="順序" disabled={isDisable} />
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
                                        <DatePicker value={value ?? ''} setValue={onChange} locale={"tw"} disabled={isDisable}></DatePicker>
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
                                        <DatePicker value={value ?? ''} setValue={onChange} locale={"tw"} disabled={isDisable}></DatePicker>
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
                                    <RadioGroup items={opData.LANG_TYPE} selectedValue={value} onSelectedValue={onChange} disabled={isDisable} />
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
                                    <textarea value={!value ? "" : value} onChange={onChange} rows={5} style={{ width: "100%" }} disabled={isDisable}></textarea>

                                </div>

                            </div>

                        )}
                    />

                </MS_Layout.panelMaster>

                {/* 查詢的Search Panel 會渲染在Modal裡面 */}
                <MS_Layout.panelSearch>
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
                </MS_Layout.panelSearch>

            </MS_Layout>
        </>
    );
}





export default Index;