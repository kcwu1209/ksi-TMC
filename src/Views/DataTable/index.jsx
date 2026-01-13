import generateData from "./generateData";
import DataTable from "../../Component/Datatable";
import { useEffect, useState } from "react";
import filterPic from './filter.jpg';
const clientRows = generateData(52);

const clientColumns = [
    {
        deletable: true,
        width: '100px',
        frozenable: true
    },
    {
        field: 'name',
        header: 'Name',
        sortable: true,
        width: '120px',
        editable: true,
        metaData: {
            type: 'number',
            floatingPoints: 3,
            numberFormat: 'float'
        },
        frozenable: true,
    },
    {
        field: 'country',
        header: 'Country',
        sortable: true,
        width: '200px',
        filter: true,
        alignFrozen: 'left',
        editable: true,
        editMode: 'dropdown',
        metaData: {
            items: [{
                text: "中文測試",
                value: "889",
                icon: null,
            }, {
                text: "aa測試",
                value: "88",
                icon: null,
            }],
            filterable: true,
            clearable: true
        },
    },
    {
        field: 'company',
        header: 'Company',
        width: '200px',
        filter: true,
        editable: true,
        editMode: 'radio',
        metaData: {
            items: [{
                text: "中文測試",
                value: "889",
            }, {
                text: "aa測試",
                value: "88",
            }],
        },
    },
    {
        field: 'representative',
        header: 'Representative',
        width: '100px',
    },
    {
        rowReorder: true,
        width: '100px',
        header: '功能'
    }
]

const normalColumns = [
    {
        width:'100px',
        rowFrozen:true,
    },
    {
        field: 'name',
        header: 'Name',
        width: '100px',
        sortable: true,
        filter: true,
        editable: true,
        editMode: 'dropdown',
        metaData: {
            items: [{
                text: "中文測試",
                value: "889",
                icon: null,
            }, {
                text: "aa測試",
                value: "88",
                icon: null,
            }],
            filterable: true,
            clearable: true
        },
        itemTemplate:(rawData)=>{
            if(rawData['name'] == 1){
                return <span>這個值等於1</span>
            }
            else{
                return rawData['name'];
            }
        },
        style:{
            'color':'red'
        }
    },
    {
        field: 'country',
        header: 'Country',
        width: '100px',
    },
    {
        field: 'company',
        header: 'Company',
        width: '100px',
    },
    {
        field: 'representative',
        header: 'Representative',
        width: '100px',
    },

]


const serviceColumns = [
    {
        selectable: true,
        frozenable: true,
        width: '100px',
    },
    {
        field: 'columN_1',
        width: '100px',
        header: 'columN_1',
        frozenable: true,
        filter: true,
        sortable: true
    },
    {
        field: 'columN_2',
        width: '100px',
        header: 'columN_2',
        filter: true
    },
    {
        field: 'columN_3',
        width: '100px',
        header: 'columN_3',
        sortable: true
    },
]

const Index = () => {
    const [noPageRows,setNoPageRows] = useState([...clientRows]);
    const [rows, setRows] = useState([...clientRows]);
    const [loading, setLoading] = useState(false);
    const [columns, setColumns] = useState([...clientColumns]);
    const [selection, setSelection] = useState(null);
    const [selections, setSelections] = useState([]);
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(5);
    const [clientPageSize, setClientPageSize] = useState(5);
    const [filters, setFilters] = useState({});
    const [sortOrder, setSortOrder] = useState('');
    const [sortField, setSortField] = useState('');
    const [clientSortOrder, setClientSortOrder] = useState('');
    const [clientSortField, setClientSortField] = useState('');
    const [noPageSortOrder, setNoPageSortOrder] = useState('');
    const [noPageSortField, setNoPageSortField] = useState('');
    const handlePageChange = (page) => {
        setPage(page);
    }
    const handlePageSizeChange = (pageSize) => {
        setPageSize(pageSize);
        setPage(0);
    }
    const handleClientPageSizeChange = (pageSize) => {
        setClientPageSize(pageSize);
    }
    const handleNoPageSort = (sortField, sortOrder) => {
        setNoPageSortField(sortField);
        setNoPageSortOrder(sortOrder);
    }
    const handleClientSort = (sortField, sortOrder) => {
        setClientSortField(sortField);
        setClientSortOrder(sortOrder);
    }
    const [totalRecords, setTotalRecords] = useState(0);//Server Paging用
    const [lazyValue, setLazyValue] = useState([]);//Server Paging用
    const loadLazyData = async () => {
        setLoading(true);
        const getCustomers = (params) => {
            const queryParams = params
                ? Object.keys(params)
                    .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
                    .join('&')
                : '';

            return fetch('https://watertrip.ksi.com.tw/AXIOSTEST/FindPageList?' + queryParams).then((res) => res.json());
        }
        const { data } = await getCustomers({
            lazyEvent: JSON.stringify({
                page: page + 1, first: page * pageSize, rows: pageSize,
                sortField: sortField, sortOrder: sortOrder ? sortOrder == 'asc' ? 1 : -1 : null, filters: Object.entries(filters).reduce((obj, [field, value]) => {
                    obj[field] = { value: value, matchMode: 'contains' }
                    return obj;
                }, {})
            }),
        });
        let res = { data: data.list, totalRecords: data.totalRecords };
        setLoading(false);
        setLazyValue(res.data);
        setTotalRecords(res.totalRecords);
    };

    const onFilter = (field, value) => {
        setPage(0)
        setFilters({ ...filters, [field]: value })
    }

    const onSort = (sortField, sortOrder) => {
        setSortField(sortField);
        setSortOrder(sortOrder);
    }

    const onEditNoPageCellComplete = (value, field, rowIndex) => {
        noPageRows[rowIndex][field] = value;
        setNoPageRows([...noPageRows]);
    }

    const onEditCellComplete = (value, field, rowIndex) => {
        rows[rowIndex][field] = value;
        setRows([...rows]);
    }

    const onDelete = (data) => {
        if (confirm('確定要刪除資料?')) {
            const tempRows = rows.filter(x => !Object.is(x, data));
            setRows([...tempRows]);
        }
    }

    const onAddNoPage = (data, rowIndex) => {
        noPageRows.splice(rowIndex, 0, data);
        setNoPageRows([...noPageRows]);
    }

    const onAdd = (data, rowIndex) => {
        rows.splice(rowIndex, 0, data);
        setRows([...rows]);
    }

    useEffect(() => {
        loadLazyData();
    }, [page, pageSize, filters, sortField, sortOrder]);
    return (
        <div className="p-5">
            <h3 className="my-3">No Paging</h3>
            <DataTable columns={normalColumns} value={noPageRows} scrollable scrollHeight={"300px"}
                sortField={noPageSortField} sortOrder={noPageSortOrder} onSort={handleNoPageSort} 
                frozenRow selectable selection={selection} onSelectionChange={(value)=>{setSelection(value)}} insertMode={'inline'} onAdd={onAddNoPage} 
                onCellEditComplete={onEditNoPageCellComplete}/>
            <h3 className="my-3">Client Load</h3>
            <DataTable columns={columns} value={rows} paginator rowsPerPageOptions={[5, 20, 50]} pageSize={clientPageSize} onPageSizeChange={handleClientPageSizeChange}
                reorderRows onRowReorder={(dragIndex, dropIndex, rows) => { setRows(rows) }} reorderColumns onColReorder={(dragIndex, dropIndex, cols) => { setColumns(cols) }}
                sortOrder={clientSortOrder} sortField={clientSortField} onSort={handleClientSort} dataKey={'id'} onDelete={onDelete}
                insertMode="modal" onAdd={onAdd} onCellEditComplete={onEditCellComplete}  tableStyle={{borderWidth:'2px',borderStyle:'solid',borderColor:'black'}}
                rowClassName={(rowData)=>{
                    if(rowData['name']==3){
                        return 'text-red-400'
                    }
                }}
                />
            <h3 className="my-3">Lazy Load</h3>
            <DataTable columns={serviceColumns} loading={loading} value={lazyValue} selection={selections} selectable selectionMode="checkbox" onSelectionChange={(value)=>{setSelections(value)}}
                paginator lazy page={page} pageSize={pageSize} onPageChange={handlePageChange} onPageSizeChange={handlePageSizeChange} rowsPerPageOptions={[5, 20, 50]} totalRecord={totalRecords}
                sortField={sortField} sortOrder={sortOrder} onSort={onSort} filters={filters} onFilter={onFilter} 
                />
            <div className="mt-4 py-2">
                <div>DataTable</div>
                <div className="mt-4 py-2">
                    <div>1.引入方式</div>
                    <div className="my-2">import DataTable from "../../Component/DataTable"</div>
                </div>
                <div className="mt-4 py-2">
                    <div>2.元件宣告</div>
                    <div>&lt;DataTable &#123;...DataTableProps&#125;/&gt;</div>
                </div>
                <div className="mt-4 py-2">
                    <div>3.Props</div>
                    <div>&#123;<br />
                        columns:欄位列表,<br />
                        value:資料列,<br />
                        scrollable:此DataTable是否要有垂直與水平捲軸,<br />
                        scrollHeight:出現垂直捲軸的最大高度，必須要設計scrollable為true,<br />
                        rowClassName:資料列的className function，參數為每個資料列，供使用者做值的判斷，回傳className，會把這個className放在tr tag上,<br/>
                        tableStyle:在table tag上的style,<br/>
                        reorderColumns:是否要drag and drop 欄位,<br/>
                        onColReorder:在Column 拖拉時的Callback function，參數有拖拉的Column Index(dragIndex)、放置的Column Index(dropIndex)及拖拉後的Columns，必須要使用columns的SetState function才會在畫面有拖拉的效果,<br/>
                        reorderRows:是否要drag and drop 資料列,<br/>
                        onRowReorder:在Row 拖拉時的Callback function，參數有拖拉的Row Index(dragIndex)、放置的Row Index(dropIndex)及拖拉後的Rows，必須要使用rows的SetState function才會在畫面有拖拉的效果,<br/>
                        paginator:是否要顯示分頁,<br/>
                        page:綁定目前的頁數，0-based,<br/>
                        pageSize:一頁要顯示幾筆資料,<br/>
                        onPageChange:換頁的監聽事件,<br/>
                        onPageSizeChange:更換PageSize的監聽事件,<br/>
                        lazy:是否要Lazy Load,<br/>
                        rowsPerPageOptions:pageSize的選項清單,<br/>
                        filters:Filter的欄位資訊，為一個object，key為有Filter的欄位名稱，對應到column裡的field屬性，value為Filter值,<br/>
                        onFilter:Filtering時的Callback function，參數有目前做篩選的藍位(field)及篩選值(value)，會在Filter中點選確認後觸發,<br/>
                        sortField:目前的排序欄位,<br/>
                        sortOrder:目前排序的方式,<br/>
                        onSort:Sorting時的Callback function，參數有目前的排序欄位(sortField)及要排序的方式(sortOrder),<br/>
                        frozenRow:是否要鎖定Row,<br/>
                        selectable:是否要有列的選取,<br/>
                        selection:選取的列,<br/>
                        selectionMode:選取列的方式，分為列選取及Checkbox選取,<br/>
                        onSelectionChange:監聽選取Row的事件,<br/>
                        dataKey:資料的主鍵，此處會用來當作table row的key,<br/>
                        onDelete:刪除資料列的監聽事件,<br/>
                        onCellEditComplete:資料編輯後的callBack函式,<br/>
                        insertMode:新增的方式，分為inline及modal,<br/>
                        onAdd:新增資料後的callBack函式，Client分頁情況下，要插入的row index為當下頁數乘上pageSize<br/>
                        &#125;</div>
                </div>
                <div className="my-4 py-2">
                    <div>4.使用說明</div>
                    <div>&#8226;&nbsp;Props中columns及value必填</div>
                    <div>&#8226;&nbsp;要讓scrollHeight有效，必須讓scrollable為true</div>
                    <div>&#8226;&nbsp;要讓拖拉Column有效，必須設定reorderColumns為true及onColReorder做SetState</div>
                    <div>&#8226;&nbsp;要顯示拖拉Row的icon，要在columns中設定rowReorder為true</div>
                    <div>&#8226;&nbsp;要讓拖拉Row有效，必須設定reorderRows為true及onRowReorder做SetState</div>
                    <div>&#8226;&nbsp;在實作onPageSizeChange時要記得手動把page設為0，第一頁</div>
                    <div>&#8226;&nbsp;rowsPerPageOptions裡的選項值其中一個一定要和page的初始值一樣</div>
                    <div>&#8226;&nbsp;無論是哪種分頁或是沒有分頁，如果要帶入預設篩選值，必須在filters這個Prop加入綁定的預設篩選值(Sorting亦同)</div>
                    <div>&#8226;&nbsp;sorting的種類分為不排序，值為''，升序，值為asc，降序，值為desc</div>
                    <div>&#8226;&nbsp;做lazy load時，若需要有實際的Filter功能，要在呼叫後端API時帶入filters進去，並在onFilter中帶入Callback Function(Sorting亦同)</div>
                    <div>&#8226;&nbsp;做凍結資料列時，需開啟frozenRow，並且在columns裡面至少要有一個column的rowFrozen設為true</div>
                    <div>&#8226;&nbsp;要做Checkbox的選取，必須設定selectable為true，selectionMode設為checkbox，至少要有一個column的selectable設為true，才能做選取checkbox</div>
                    <div>&#8226;&nbsp;onDelete要有效，必須在columns裡面至少要有一個column的deletable設為true</div>
                    <div>&#8226;&nbsp;在inline的新增時，新增一個空的資料列後，點擊任何可編輯的Column，會觸發onCellEditComplete</div>
                    <div>&#8226;&nbsp;Column在編輯或新增時，會根據其column的editMode來渲染該編輯元件，目前支援Input、Dropdown、RadioGroup</div>
                    <div>&#8226;&nbsp;使用此元件時，必須事先安裝lodash-es，安裝指令:npm install lodash-es</div>
                    <div>&#8226;&nbsp;樣式修改，可到DataTable元件裡面，table、tr、th、td tag各個className皆可做修改</div>
                    <div>&#8226;&nbsp;使用此元件時，必須在index.html中加入div tag，id為filter，讓filter可以掛載到該DOM上，如下圖</div>
                    <img src={filterPic}/>
                </div>
                <div className="my-4 py-2">
                    <div>5.Column的屬性</div>
                    <div>&#123;<br />
                        field:資料列的欄位名稱,<br />
                        header:顯示的欄位名稱,<br />
                        width:欄位最小寬度(css中的min-width),<br />
                        frozenable:可做凍結,<br />
                        alignFrozen:凍結方向，分為left和right，預設為left,<br/>
                        filter:是否能被篩選,<br/>
                        sortable:是否能被排序,<br/>
                        rowFrozen:該欄位可否用來凍結Row,<br/>
                        rowReorder:該欄位可否用來Drag And Drop Row,<br/>
                        editable:該欄位可否編輯和新增,<br/>
                        editMode:編輯或新增模式之下要渲染的元件類別，目前支援說明如下:<br/>
                        &nbsp;&nbsp;Input-&gt;text email tel date time number (正整數、小數點、一般) invoice 文字遮罩<br/>
                        &nbsp;&nbsp;RadioGroup<br/>
                        &nbsp;&nbsp;Dropdown-&gt;單選 filterable clearable<br/>
                        metaData:編輯或新增模式之下要渲染的元件類別對應的Prop,<br/>
                        selectable:是否可作為選擇開關，必須要在元件的selectionMode為checkbox才有效,<br/>
                        style:header的style,<br/>
                        itemTemplate:此欄位的資料列要渲染的DOM,<br/>
                        &#125;</div>
                </div>
            </div>
        </div>
    );

}

export default Index;