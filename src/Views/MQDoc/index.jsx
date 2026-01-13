import { useState } from 'react';
import MDLayout from "../../Layout/MD_Layout";
import swal from '../../Common/SweetAlert'
import Input from '../../Component/Input';
import { useForm, Controller, useFieldArray } from 'react-hook-form'
import RadioGroup from '../../Component/Radio';
import { ErrorIcon } from '../../Component/UtilityComponent';
import { addDetails, nvl } from '../../Common/Function';
import { KsiEnum } from '../../Common/Config';
import DataTable from '../../Component/Datatable';
import { faPlus, faMinus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { _doDelMutiDetailRow, _doInsDetailRow } from '../../Layout/mylib';
import { QuBtn} from '../../Component/QuModal';
import QuModalDoc from './QuModalDoc';

//每一個QuModal需自定義QuModal元件，參考QuModalDoc
const Index = () => {

    //(必要)程式代碼
    const progNo = "MD";

    //(必要)定義Grid欄位內容
    const columnDefs = [

        {
            field: 'ID',
            width: '100px',
            header: '代號',
        },
        {
            field: 'NAME',
            width: '300px',
            header: '名稱',
        },
        {
            field: 'SEX',
            width: '100px',
            header: '性別',
        },
    ]

    //(必要)  3. 此功能會用到的按鈕 傳入國興後端 NavBtn Enum 
    const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8, 11, 12];



    // (選) 目前opData 傳入MLayout setOpData props
    const [opData, setOpData] = useState([]);
    // (選) 目前ksi status  set方法必須傳入MDLayout setStatus props
    const [status, setStatus] = useState(KsiEnum.status.browse);
    // (選) 目前tableRowData  set方法必須傳入MLayout setRowData props
    const [rowData, setRowData] = useState([]);
    // (必) 目前選中的RowData  set方法必須傳入MDLayout setSelection props
    const [selection, setSelection] = useState({});
    // (選) 廣播事件
    const events = {

        inited: async (a_arg) => {
            swal.fire("init", "", "info");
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

            swal.fire("searched 事件", "", "info");
        },
        searched_error: (a_arg) => {
            swal.fire("searched_error", "", "warning");
        },
        inserted: () => {
            swal.fire("inserted", "", "info");
        },
        edited: () => {
            swal.fire("edited", "", "info");
        },
        posting: (a_arg) => {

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
            //a_arg.isShowMessage =false; 
            swal.fire("posted 事件", "", "info");
        },
        posted_error: (a_arg) => {
            swal.fire("posted 事件", "", "error");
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
        copying: () => {

        },
        copyed: () => {

        },
        printing: () => {
            searchHookForm.setValue("searchData.ID", selection['ID'])
        },
        expXLSing: () => {
            searchHookForm.setValue("searchData.ID", selection['ID'])
        },
        detailInsertedEvent: () => {

        },
        detailInsertingEvent: () => {

        },
        detailCopyedEvent: () => {
            swal.fire("copyed 事件", "", "info");
        },
        detailCopyingEvent: () => {

        },
        multiDetailDeletingEvent: () => {

        },
        multiDetailDeletedEvent: () => {

        },
        detailDeletingEvent: () => {

        },
        detailDeletedEvent: () => {

        },
        quModalCallbacking:()=>{
            swal.fire({
                title:"quModalCallbacking事件",
                icon:'info'
            })
        },
        quModalCallbacked:(a_arg)=>{
            //此處的dst是modal的sender名稱
            if(a_arg.dst == 'test'){
                masterHookForm.setValue("editRow.NAME",a_arg.oldRow['PROG_NO'], { shouldDirty: true })
            }
            if(a_arg.dst == 'testMul'){
                a_arg.rows.forEach((row)=>{
                    _doInsDetailRow(0,status,gridDetails,events.detailInsertingEvent,events.detailInsertedEvent,(dataIndex,l_newRow)=>{
                        l_newRow['DID'] = row['ID'];
                        l_newRow['CONTENT'] = row['PROG_NO'];
                        details0DataHook.append(l_newRow);
                    },null,detailsData0);
                })

            }
        },
        quModaling:(a_arg)=>{
            swal.fire({
                title:'quModaling事件',
                icon:'info'
            })
             //此處的sender是modal的sender名稱
            if (a_arg.sender == 'test') {
                a_arg.oldRow.NAME = nvl(masterHookForm.getValues('editRow.NAME'),'');
            }
            if(a_arg.sender == 'testMul'){
                a_arg.oldRow.NAME = nvl(masterHookForm.getValues('editRow.NAME'),'');
            }
        },

    }

    //(必要) hookform
    const masterHookForm = useForm();
    //(必) 明細的gridDetails(對應到angular版的gridDetails，為2維陣列)
    let gridDetails = [];
    // #region 第一個明細資料設定
    //(選) 每個detailsData的fieldArray的render key，預設的欄位名稱為id，如果剛好明細資料中有id，要設定此變數
    const details0DataHookKeyName = 'uid';
    //(必) 明細資料的資料建立，必須綁定masterHookForm
    const details0DataHook = useFieldArray({
        control: masterHookForm.control,
        name: 'detailsData.0.value',
        keyName: details0DataHookKeyName
    })
    //(必) 明細資料的watch
    const detailsData0 = masterHookForm.watch('detailsData.0.value')
    //設定gridDetails中第一個gridDetail的欄位與是否要有特定的功能按鈕，目前有"選取"、"複製"、"刪除""
    addDetails(gridDetails, true, true, true, [{
        field: "DID",
        width: "100px",
        header: "序號",
        itemTemplate: (rawData, rowIdx) => {
            return <Controller
                //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
                key={details0DataHook.fields[rowIdx]?.uid}
                control={masterHookForm.control}
                name={`detailsData.0.value[${rowIdx}].DID`}
                rules={{ required: { value: true, message: "【序號】不可空白!" } }}
                render={({ field: { onChange, value }, fieldState: { error } }) => (
                    <div className='flex flex-wrap'>
                        <div className=' w-full md:w-1/6 control-title'>
                            <ErrorIcon error={error} />
                        </div>
                        <div className=' w-full md:w-2/3'>
                            <Input type='number' value={value ?? ''} setValue={onChange} isThousandedNumber/>
                        </div>
                    </div>

                )}
            />
        }
    },
    {
        field: "CONTENT",
        width: "200px",
        header: "內容",
        itemTemplate: (rawData, rowIdx) => {
            return <Controller
                control={masterHookForm.control}
                //key一定要宣告，為該detailsData的fields的第幾筆資料的keyName
                key={details0DataHook.fields[rowIdx]?.uid}
                name={`detailsData.0.value[${rowIdx}].CONTENT`}
                rules={{ required: { value: true, message: "【內容】不可空白!" } }}
                render={({ field: { onChange, value }, fieldState: { error } }) => {
                    return (
                        <div className='flex flex-wrap'>
                            <div className=' w-full md:w-1/6 control-title'>
                                <ErrorIcon error={error} />
                            </div>
                            <div className=' w-full md:w-2/3'>
                                <Input type='text' value={value ?? ''} setValue={onChange} />
                            </div>
                        </div>

                    )
                }}
            />
        }
    }
    ], events.detailDeletingEvent, events.detailDeletedEvent, events.detailCopyedEvent, events.detailCopyingEvent, details0DataHook, details0DataHookKeyName, masterHookForm);
    //(選)如果有選擇資料的功能，必須要宣告下面2行
    const [detailSelections, setDetailSelections] = useState([]);
    const onDetailsSelectionChange = (selections) => {
        setDetailSelections([...selections]);
    }
    // #endregion
    //(必要) hookform
    const searchHookForm = useForm();




    const customBtn = () => {
        if (status === KsiEnum.status.browse) {
            alert(JSON.stringify(selection));
        } else {
            let a = JSON.stringify(masterHookForm.getValues("editRow"))
            alert(a);
        }
    }


    return (
        <>

            <MDLayout title={`MQ`} progNo={progNo} btnTypes={btnTypes} events={events} columnDefs={columnDefs} setOpData={setOpData} setStatus={setStatus} setRowData={setRowData} setSelection={setSelection} selection={selection}
                masterHookForm={masterHookForm} searchHookForm={searchHookForm} detailsDataHooks={[details0DataHook]}
            >
                {/* 自定義按鈕Panel */}
                <MDLayout.rightNavBtn>
                    {
                        <div className={`btn-section w-full sm:w-1/2 md:w-1/5 lg:w-1/6 xl:w-1/12`}>
                            <button className={`web-btn btn-main`} onClick={customBtn}  >
                                <span>自定義</span>
                            </button>
                        </div>
                    }

                </MDLayout.rightNavBtn>

                <MDLayout.panelMaster>
                    <Controller
                        control={masterHookForm.control}
                        name="editRow.ID"
                        rules={{ required: { value: true, message: "【編號】不可空白!" } }}
                        render={({ field: { onChange, value }, fieldState: { error } }) => (
                            <div className='flex flex-wrap form-group'>
                                <div className=' w-full md:w-1/6 control-title'>
                                    <ErrorIcon error={error} />
                                    <label className={`control-label`}>編號</label>
                                </div>
                                <div className=' w-full md:w-2/6'>
                                    <Input value={value ?? ''} setValue={onChange} type="text" disabled={status == KsiEnum.status.edit} />
                                </div>
                            </div>
                        )}
                    />
                    <Controller
                        control={masterHookForm.control}
                        name="editRow.NAME"
                        rules={{
                            required: { value: true, message: "【姓名】不可空白!" },
                        }}

                        render={({ field: { onChange, value }, fieldState: { error } }) => (
                            <div className='flex flex-wrap form-group'>
                                <div className='w-full md:w-1/6 control-title'>
                                    <ErrorIcon error={error} />
                                    <label className='control-label required-label'>姓名</label>
                                </div>
                                <div className='w-full md:w-1/6'>
                                    <Input value={value ?? ''} setValue={onChange} type="text" />
                                </div>
                                    <QuBtn sender={"test"} 
                                    quModalCallbackedEvent={events.quModalCallbacked} quModalCallbackingEvent={events.quModalCallbacking}
                                    quModalingEvent={events.quModaling} >
                                        <QuModalDoc />
                                    </QuBtn>
                            </div>
                        )}
                    />
                    <Controller
                        control={masterHookForm.control}
                        name="editRow.SEX"
                        rules={{
                            required: { value: true, message: "【性別】不可空白!" },
                        }}

                        render={({ field: { onChange, value }, fieldState: { error } }) => (
                            <div className='flex flex-wrap form-group'>
                                <div className='w-full md:w-1/6 control-title'>
                                    <ErrorIcon error={error} />
                                    <label className='control-label required-label'>性別</label>
                                </div>
                                <div className='w-full md:w-1/6 flex flex-wrap items-center'>
                                    <RadioGroup items={[{ KEY: '1', DESC: '男' }, { KEY: '0', DESC: '女' }]} selectedValue={value} onSelectedValue={onChange} />
                                </div>
                            </div>
                        )}
                    />



                    <div>
                        <div className="gridDetailToolbar">
                            <div className="btn-group btn-group-sm">
                                <button type="button" id="btnIns_D1" className="btn bg-[#409eff] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#409eff] !px-4 !py-2" onClick={() => _doInsDetailRow(0, status, gridDetails, events.detailInsertingEvent, events.detailInsertedEvent, (dataIndex, l_newRow) => {
                                    details0DataHook.append(l_newRow);
                                }, null, detailsData0)}><FontAwesomeIcon icon={faPlus} />新增</button>
                                <button type="button" id="btnDel_D1" className="btn bg-[#409eff] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#409eff] !px-4 !py-2"
                                    onClick={() => { _doDelMutiDetailRow(0, status, events.multiDetailDeletingEvent, events.multiDetailDeletedEvent, detailSelections, setDetailSelections, detailsData0, details0DataHook.remove) }}><FontAwesomeIcon icon={faMinus} />刪除</button>
                                <QuBtn sender='testMul' isMultiSelect quModalCallbackedEvent={events.quModalCallbacked} quModalCallbackingEvent={events.quModalCallbacking}
                                    quModalingEvent={events.quModaling} btnElement={<button type="button" id="btnInsMD0" className="btn bg-[#409eff] shadow-[2px_2px_3px_-2px_rgba(51, 51, 102, 0.3)] border-[1px_solid_#409eff] !px-4 !py-2">批次新增</button>}>
                                    <QuModalDoc isMultiSelect/>
                                </QuBtn>
                            </div>
                        </div>
                        <div className="gridDetailPanel">
                            <Controller
                                control={masterHookForm.control}
                                name="detailsData.0.value"
                                render={({ field: { value } }) => (
                                    <DataTable columns={gridDetails[0].columnDefs} value={value} scrollable scrollHeight={"600px"}
                                        selectable selectionMode='checkbox' onSelectionChange={onDetailsSelectionChange} selection={detailSelections} />
                                )}
                            />

                        </div>
                    </div>
                </MDLayout.panelMaster>

                {/* 查詢的Search Panel panelSearch */}
                <MDLayout.panelSearch>
                    <div className=' w-[200px] md:w-[500px]'>
                        <Controller
                            control={searchHookForm.control}
                            name="searchData.NAME"

                            render={({ field: { onChange, value }, fieldState: { error } }) => (
                                <div className='flex flex-wrap form-group'>
                                    <div className='w-full md:w-1/3 control-title'>
                                        <ErrorIcon error={error} />
                                        <label className='control-label'>姓名</label>
                                    </div>
                                    <div className='w-full md:w-1/3'>
                                        <Input value={value ?? ''} setValue={onChange} type="text" />
                                    </div>
                                </div>
                            )}
                        />
                        <Controller
                            control={searchHookForm.control}
                            name="searchData.SEX"

                            render={({ field: { onChange, value }, fieldState: { error } }) => (
                                <div className='flex flex-wrap form-group'>
                                    <div className='w-full md:w-1/3 control-title'>
                                        <ErrorIcon error={error} />
                                        <label className='control-label'>性別</label>
                                    </div>
                                    <div className='w-full md:w-1/3 flex flex-wrap items-center'>
                                        <RadioGroup items={[{ KEY: '1', DESC: '男' }, { KEY: '0', DESC: '女' }]} selectedValue={value} onSelectedValue={onChange} />
                                    </div>
                                </div>
                            )}
                        />
                    </div>
                </MDLayout.panelSearch>

            </MDLayout>
        </>


    );


}





export default Index;