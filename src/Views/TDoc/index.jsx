import Input from '../../Component/Input';
import TLayout from '../../Layout/T_Layout';
import { useState } from "react";
import { useForm, Controller } from 'react-hook-form';
import { isEmpty } from "../../Common/Function";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUpload } from '@fortawesome/free-solid-svg-icons';
import { _doUpload } from '../../Layout/mylib';
import { ErrorIcon } from '../../Component/UtilityComponent';
import DropDown from '../../Component/DropDown';

const Index = () => {

    //(必要)程式代碼
    const progNo = "T";

    // (選) 目前opData 傳入RLayout setOpData props
    const [opData, setOpData] = useState({});
    //(必要) hookform
    const masterHookForm = useForm();

    /**
     * 初始後事件 inited
     */
    const onInited = () => {

    }

    // (選) 廣播事件
    const events = {
        inited: onInited,
        uploading: (a_arg) => {
            const fileName = masterHookForm.getValues("FILENAME");
            if (isEmpty(fileName)) {
                a_arg.cancel = true;
                a_arg.message = "請選擇檔案以供上傳！！";
            }
            //清空回傳單號
            a_arg.files.push(fileName);
        },
        uploaded: (a_arg) => {
            //取得[上傳檔案]名稱
            a_arg.message = "上傳作業完成！" + a_arg.files[0];
            //a_arg.isShowMessage = false;//不顯示成功訊息
        },
        //--開始執行批次處理 batchOKing ----------------------------------------
        batchOKing:(a_arg)=>{
            if(isEmpty(masterHookForm.getValues('searchData.COMM_NA'))) {
                a_arg.cancel = true;
                a_arg.message = "[類別名稱]不可空白！";
            }
            //清空回傳單號
            masterHookForm.setValue("SEQNO",'');
        },
        //--取得執行批次處理結果 batchOKed ----------------------------------------
        batchOKed:(a_arg)=>{
            //將回傳單號放入欄位
            masterHookForm.setValue("SEQNO",a_arg.oldRow['SEQNO']);
            a_arg.isShowMessage = false;//不顯示成功訊息
        }
    }

    return <TLayout title="批次處理程式範例" progNo={progNo} masterHookForm={masterHookForm} events={events} setOpData={setOpData} btnTypes={[]}>
        <TLayout.panelMaster>
            <form name="searchForm" role="form" className="form-horizontal">
                <Controller
                    control={masterHookForm.control}
                    name="searchData.COMM_NO"
                    rules={{
                        required: { value: true, message: "【類別代碼】不可空白!" },
                    }}
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                        <div className='flex flex-wrap form-group'>
                            <div className="w-full md:w-1/6 control-title">
                                <ErrorIcon error={error} />
                                <label className='control-label'>類別代碼</label>
                            </div>
                            <div className="w-full md:w-1/3">
                                <Input value={value??''} setValue={onChange} type='text'/>
                            </div>
                        </div>
                    )}
                />
                <div className='flex flex-wrap form-group'>
                    <div className="w-full md:w-1/6 control-title">
                        <label className='control-label'>類別名稱</label>
                    </div>
                    <div className="w-full md:w-1/3">
                        <Controller
                            control={masterHookForm.control}
                            name="searchData.COMM_NA"
                            render={({ field: { onChange, value } }) => (
                                <Input value={value??''} setValue={onChange} type='text'/>
                            )}
                        />
                    </div>
                </div>
                <div className='flex flex-wrap form-group'>
                    <div className="w-full md:w-1/6 control-title">
                        <label className='control-label'>系統別</label>
                    </div>
                    <div className="w-full md:w-1/3">
                        <Controller
                            control={masterHookForm.control}
                            name="searchData.SYS_ID"
                            render={({ field: { onChange, value } }) => (
                                <DropDown value={value} setValue={onChange} data={opData.COMSYS_ID} />
                            )}
                        />
                    </div>
                </div>
                <div className='flex flex-wrap form-group'>
                    <div className="w-full md:w-1/6 control-title">
                        <label className='control-label'>回傳單號</label>
                    </div>
                    <div className="w-full md:w-1/3">
                        <Controller
                            control={masterHookForm.control}
                            name="SEQNO"
                            render={({ field: { onChange, value } }) => (
                                <Input value={value??''} setValue={onChange} disabled type='text'/>
                            )}
                        />
                    </div>
                </div>
                <div className='flex flex-wrap form-group'>
                    <div className="w-full md:w-1/6 control-title">
                        <label className='control-label'>上傳檔案</label>
                    </div>
                    <div className="w-full md:w-1/3">
                        <Controller
                            control={masterHookForm.control}
                            name="FILENAME"
                            render={({ field: { onChange, value } }) => (
                                <Input type='file' setValue={onChange} />
                            )}
                        />
                    </div>
                    <div className="w-full md:w-1/6">
                        <button type="button" className='btn !text-[#000000] !px-4 !py-2' onClick={() => { _doUpload(events.uploading, events.uploaded) }}><FontAwesomeIcon icon={faUpload} />上傳檔案</button>
                    </div>
                </div>
            </form>
        </TLayout.panelMaster>
    </TLayout>

}

export default Index;