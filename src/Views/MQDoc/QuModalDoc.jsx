import {  useState } from 'react';
import Q_Layout from "../../Layout/Q_Layout";
import swal from '../../Common/SweetAlert'
import Input from '../../Component/Input';
import { useForm, Controller } from 'react-hook-form'
import DropDown from '../../Component/DropDown';

//此處的isMultiSelect屬性不是必要，因為不只一個地方使用到他，一個為單筆選擇，另一個為多筆選擇，所以才加上isMultiSelect做區分
const Index = ({isMultiSelect = false}) => {

    const progNo = "SYSPAS010Q2";

    const columnDefs = [
        {
            field: 'ID',
            width: '50px',
            header: 'ID',
        },
        {
            field: 'UP_PROG_NA',
            width: '150px',
            header: '上目錄',

        },
        {
            field: 'PROG_NO',
            width: '100px',
            header: '程式代碼',
        },
        {
            field: 'PROG_NA',
            width: '150px',
            header: '程式名稱',
        },
        {
            field: 'SYS_ID',
            width: '100px',
            header: '系統代碼',
        },
        {
            field: 'SYS_ID_C',
            width: '150px',
            header: '系統別',
        },
    ]
    if(isMultiSelect){
        columnDefs.unshift({
            field:'',
            width:'80px',
            selectable:true
        })
    }


    const btnTypes = [0, 1, 2, 3, 4, 5, 6, 9, 8, 11, 12];

    const masterHookForm = useForm();
    const [opData, setOpData] = useState([]);
    const [rowData, setRowData] = useState([]);
    const [selection, setSelection] = useState(isMultiSelect?[]:{});

    const events = {

        inited: (a_arg) => {


        },
        searching: (a_arg) => {
            // a_arg.async = true;

            // swal.fire({
            //     title: "searching 確定要查詢?",
            //     showCancelButton: true,
            //     icon: "info"
            // }).then((res) => {
            //     if (!res.value) {
            //         a_arg.cancel = true;
            //         a_arg.message = "searching 測試取消訊息";
            //     }
            //     Promise.resolve(a_arg.defer);
            // })
        },
        /**
         * 
         * @param {Array} a_arg 
         */
        searched: (a_arg) => {
            // if (a_arg.masterData.length === 0) {
            //     swal.fire("輸入範圍內查不到相符合資料，請查明後繼續");
            //     return;
            // }



        },

        searched_error: (a_arg) => {
            swal.fire("searched_error", "", "warning");
        },
        quModalInited:(a_arg)=>{
            if (a_arg.sender == 'test') {
                masterHookForm.setValue("searchData.PROG_NOA",a_arg.oldRow.NAME);
            }
            if (a_arg.sender == 'testMul') {
                masterHookForm.setValue("searchData.PROG_NOA",a_arg.oldRow.NAME);
            }
        }

    }

    return (
        <>
            <Q_Layout title={`Q`} progNo={progNo} btnTypes={btnTypes} columnDefs={columnDefs} masterHookForm={masterHookForm}
                events={events} setOpData={setOpData} setRowData={setRowData} setSelection={setSelection}>

                <Q_Layout.panelMaster>
                    <div className='flex flex-wrap form-group'>
                        <Controller
                            control={masterHookForm.control}
                            name="searchData.ID"
                            render={({ field: { onChange, value } }) => (
                                <>
                                    <div className=' w-full sm:1/2 md:w-1/4  control-title pr-4'>
                                        <label className={`control-label `}> 程式ID</label>
                                    </div>
                                    <div className=' w-full sm:1/2 md:w-1/4 '>
                                        <Input value={value ?? ''} setValue={onChange} type='text' />
                                    </div>
                                </>
                            )}
                        />

                        <Controller
                            control={masterHookForm.control}
                            name="searchData.PROG_NOA"
                            render={({ field: { onChange, value } }) => (
                                <>
                                    <div className=' w-full sm:1/2 md:w-1/4  control-title pr-4'>
                                        <label className={`control-label `}> 程式代碼</label>
                                    </div>
                                    <div className=' w-full sm:1/2 md:w-1/4 '>
                                        <Input value={value ?? ''} setValue={onChange} type='text' />
                                    </div>
                                </>
                            )}
                        />

                        <Controller
                            control={masterHookForm.control}
                            name="searchData.PROG_NA"
                            render={({ field: { onChange, value } }) => (
                                <>
                                    <div className=' w-full sm:1/2 md:w-1/4  control-title pr-4'>
                                        <label className={`control-label `}> 程式名稱</label>
                                    </div>
                                    <div className=' w-full sm:1/2 md:w-1/4 '>
                                        <Input value={value ?? ''} setValue={onChange} type='text' />
                                    </div>

                                </>
                            )}
                        />

                        <Controller
                            control={masterHookForm.control}
                            name="searchData.SYS_ID"
                            render={({ field: { onChange, value } }) => (
                                <>
                                    <div className=' w-full sm:1/2 md:w-1/4  control-title pr-4'>
                                        <label className={`control-label `}> 系統代碼</label>
                                    </div>
                                    <div className=' w-full sm:1/2 md:w-1/4 '>
                                        <DropDown value={value} setValue={onChange} data={opData.COMSYS_ID} clearable filterable />
                                    </div>

                                </>
                            )}
                        />

                    </div>






                </Q_Layout.panelMaster>

            </Q_Layout>
        </>
    );
}





export default Index;