import DataTable from "../../Component/Datatable";
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from "react";
import { setValue,setLoading,setLazyLoading,setLazyValue } from "../../CustomHook/Redux/slice/DataTable";
import { updateRow, addRow } from "../../CustomHook/Redux/slice/DataTable";
import RadioGroup from "../../Component/Radio";
import { useAddDataMutation, useDeleteDataMutation, useLazyFindPageDataQuery, useLazyGetAllDataQuery } from "../../CustomHook/Redux/service/DataTable";

const columns = [
    {
        deletable: true,
        width: '100px',
    },
    {
        field: 'columN_1',
        width: '100px',
        header: 'columN_1',
        editable: true
    },
    {
        field: 'columN_2',
        width: '100px',
        header: 'columN_2',
        editable: true,
        editMode: 'dropdown',
        metaData: {
            items: [
                {
                    text: '男',
                    value: '男',
                    icon: null
                },
                {
                    text: '女',
                    value: '女',
                    icon: null
                }
            ]
        }
    },
    {
        field: 'columN_3',
        width: '100px',
        header: 'columN_3',
        editable: true
    }
]


const Index = () => {
    //#region RTK Query
    const [getAllData] = useLazyGetAllDataQuery();
    const [addData] = useAddDataMutation();
    const [deleteData] = useDeleteDataMutation();
    const [findPageData] = useLazyFindPageDataQuery();
    //#endregion
    const { lazyValue, lazyLoading, totalRecords } = useSelector(state => {
        return state.lazyDataTable
    })
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(5);
    const [insertMode, setInsertMode] = useState('inline');
    const handlePageChange = (page) => {
        setPage(page);
    }
    const handlePageSizeChange = (pageSize) => {
        setPageSize(pageSize);
        setPage(0)
    }

    const dispatch = useDispatch();
    const readLazyData = ()=>{
        dispatch(setLazyLoading(true));
        findPageData({page,pageSize}).unwrap().then((fulfilled)=>{
            dispatch(setLazyValue({data:fulfilled.data.list,totalRecords:fulfilled.data.totalRecords}));
        }).finally(()=>{
            dispatch(setLazyLoading(false));
        })
    }
    useEffect(() => {
        readLazyData();
    }, [page, pageSize]);

    const { value, loading } = useSelector(state => state.clientDataTable);
    const readClientData = ()=>{
        dispatch(setLoading(true));
        getAllData().unwrap().then((fulfilled)=>{
            dispatch(setValue(fulfilled.data))
        }).finally(()=>{
            dispatch(setLoading(false));
        })
    }
    useEffect(() => {
        readClientData();
    }, []);

    
    const onAddClient = (data, rowIndex) => {
        if (insertMode == 'inline') {
            dispatch(addRow({ value: data, rowIndex: rowIndex }));
        }
        else {
            addData({...data}).unwrap().then(()=>{
                alert('新增資料成功')
            }).catch(()=>{
                alert('新增資料失敗')
            }).finally(()=>{
                readClientData();
            })
        }
    }

    const onClientEditCellComplete = (val, field, rowIndex) => {
        dispatch(updateRow({ value: val, field: field, rowIndex: rowIndex }));
    }
    
    const onDeleteClient = (data) => {
        if (confirm('確定要刪除資料?')) {
            deleteData({id:data['id']}).unwrap()
            .then((fulfilled)=>{
                if(fulfilled.success){
                    alert('刪除資料成功')
                }
                else{
                    alert('刪除資料失敗')
                }
            }).catch(()=>{
                alert('刪除資料失敗')
            }).finally(()=>{
                readClientData();
            })
        }
    }

    const onDelete = (data) => {
        if (confirm('確定要刪除資料?')) {
            deleteData({id:data['id']}).unwrap()
            .then((fulfilled)=>{
                if(fulfilled.success){
                    alert('刪除資料成功')
                }
                else{
                    alert('刪除資料失敗')
                }
            }).catch(()=>{
                alert('刪除資料失敗')
            }).finally(()=>{
                setPage(0);
                readLazyData();
            })
        }
    }

    return (
        <div className="p-5">
            <p className="mb-2">
                透過Redux的Inline Action及RTK-Query的非同步來處理Table的CRUD，分為Lazy Load及Client Load的Reducer
            </p>
            <h3>Lazy Load Read</h3>
            <DataTable columns={columns} value={lazyValue} paginator lazy pageSize={pageSize} page={page} rowsPerPageOptions={[5, 20, 50]} totalRecord={totalRecords}
                onPageChange={handlePageChange} onPageSizeChange={handlePageSizeChange} loading={lazyLoading} onDelete={onDelete} />
            <h3>Client Load CRUD</h3>
            <RadioGroup items={[{ text: 'inline新增', value: 'inline' }, { text: 'modal新增', value: 'modal' }]} selectedValue={insertMode} onSelectedValue={setInsertMode} />
            <DataTable columns={columns} value={value} pageSize={5} rowsPerPageOptions={[5, 20, 50]} paginator
                insertMode={insertMode} onAdd={onAddClient} onCellEditComplete={onClientEditCellComplete} onDelete={onDeleteClient} loading={loading} />
            <div className="mt-4 py-2">
                <div className="mt-4 py-2">
                    <div>【引入方式】</div>
                    <div className="my-2">1.使用redux API:import &#123; useDispatch, useSelector &#125; from 'react-redux';
                        <br />useDispatch為更新redux state，useSelector為取得redux state
                    </div>
                    <div className="my-2">2.import &#123; deleteClientData, readData, addClientData,deleteData,readClientData &#125; from "../../CustomHook/Redux/slice/DataTable";
                        <br />取得非同步操作的action creator
                    </div>
                    <div className="my-2">3.import &#123; updateRow,addRow &#125; from "../../CustomHook/Redux/slice/DataTable";
                        <br />取得直接更動Redux State的Redux Action
                    </div>
                </div>
                <div className="mt-4 py-2">
                    <div>【使用方式】</div>
                    <div>1.建立Redux</div>
                    <div className="my-2">Step 1:創建一個slice，主要屬性有name(命名)、initialState(初始Redux狀態)、reducers(更動Redux State的Redux Action)、extraReducers(放進其他reducers的地方，這邊是放redux-thunk object)</div>
                    <div className="my-2">Step 2:為了要取得 Redux store 的資料，在main.jsx中使用&lt;Provider/&gt;包住store，語法:&lt;Provider store=&#123;store&#125;&gt;</div>
                    <div className="my-2">Step 3(Optional):如果需要非同步Redux操作，可用RTK-Query，<br />
                       先建立Axios的baseQuery，再把BaseQuery融進RTK-Query中，並在EndPoint中建立各種API</div>
                    <div className="my-2">Step 4(Optional):延續Step 3，在Component使用時，引進rtk-Query建立的各種API Hook，呼叫Hook時先用unwrap，接下來是promise的寫法，開始做Redu的全預狀態管理</div>
                    <div className="my-2">Step 5:在store中將所需要的reducer彙總起來</div>
                    <div className="my-2">Step 6:為了要取得 Redux store 的資料，在main.jsx中使用&lt;Provider/&gt;包住store，語法:&lt;Provider store=&#123;store&#125;&gt;</div>
                    <div className="my-2 text-red-700">注意:需匯出reducer、action、rtk-Query object</div>


                    <div className="mt-4">2.呼叫Redux</div>
                    <div className="my-2">取用redux state，用useSelector包起來，裡面為callback function，參數為reducer型態的變數，視需求回傳configureStore裡的任一reducer</div>
                    <div className="my-2">更動redux state，用useDispatch這個function所回傳的function，把要更動的action或是redux-thunk function放進這個function中</div>
                </div>
            </div>
        </div>
    )
}

export default Index;