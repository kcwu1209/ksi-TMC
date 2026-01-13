import { useEffect, useState } from "react";
import axios from "axios";
import './temp.css';
import Input from "../../Component/Input";

//DATATABLE
import DataTable from "../../Component/Datatable";
const clientColumnsDetail = [
  {
    field: 'id',
    header: 'id',
    width: '100px',
  },
  {
    field: 'columN_1',
    header: 'Name',
    width: '100px',
  },
  {
    field: 'columN_2',
    header: 'basic',
    width: '100px',
  },
  {
    field: 'columN_3',
    header: 'birtherday',
    width: '150px',
  },
]

const Index = () => {

  const [post_column_1, setpost_column_Value1] = useState('');
  const [post_column_2, setpost_column_Value2] = useState('');
  const [post_column_3, setpost_column_Value3] = useState('');


  const [put_column_1, setput_column_Value1] = useState('');
  const [put_column_2, setput_column_Value2] = useState('');
  const [put_column_3, setput_column_Value3] = useState('');

  const [put_id, setput_id] = useState('');

  const [delete_id, setdelete_id] = useState('');

  const [columnsDetail, setColumnsDetail] = useState([...clientColumnsDetail]);
  const getCustomers = (params) => {
    const queryParams = params
      ? Object.keys(params)
        .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
        .join('&')
      : '';

    return fetch('https://watertrip.ksi.com.tw/AXIOSTEST/FindPageList?' + queryParams).then((res) => res.json());
  }

  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);//Server Paging用
  const [customers, setCustomers] = useState([]);//Server Paging用
  let networkTimeout = null;

  const loadLazyData = () => {
    setLoading(true);
    if (networkTimeout) {
      clearTimeout(networkTimeout);
    }

    //imitate delay of a backend call
    networkTimeout = setTimeout(() => {
      getCustomers({
        lazyEvent: JSON.stringify({
          page: page + 1, first: page * pageSize, rows: pageSize, sortField: sortField, sortOrder: sortOrder ? sortOrder == 'asc' ? 1 : -1 : null,
          filters: Object.entries(filters).reduce((obj, [field, value]) => {
            obj[field] = { value: value, matchMode: 'contains' }
            return obj;
          }, {})
        })
      }).then((data) => {
        setTotalRecords(data.data.totalRecords);
        setCustomers(data.data.list);
        setLoading(false);
      });
    }, Math.random() * 1000 + 250);
  };
  const [filters, setFilters] = useState({ 'company': 'a' });
  const [selections, setSelections] = useState([]);
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState('');
  const [pageSize, setPageSize] = useState(99999);
  const [page, setPage] = useState(0);
  const onFilter = (field, value) => {
    setPage(0)
    setFilters({ ...filters, [field]: value })
  }
  const onSort = (sortField, sortOrder) => {
    setSortField(sortField);
    setSortOrder(sortOrder);
  }
  const handlePageChange = (page) => {
    setPage(page);
  }
  const handlePageSizeChange = (pageSize) => {
    setPageSize(pageSize);
    setPage(0);
  }

  function getEX() {
    axios
      .get("https://watertrip.ksi.com.tw/AXIOSTEST/FindList")
      .then((response) => {
          console.log(response.data)
          alert(JSON.stringify(response.data));
          loadLazyData();
      });
  }

  function postEX() {
    var vm = {};
    vm.COLUMN_1 = post_column_1;
    vm.COLUMN_2 = post_column_2;
    vm.COLUMN_3 = post_column_3;
    axios({
      method: 'post',
      url: "https://watertrip.ksi.com.tw/AXIOSTEST/Create",
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      data: vm
    })
      .then(
        (response) => {
          console.log(response)
          loadLazyData();
          alert('sueccess');
        }
      );
  }

  function putEX() {
    var vm = {};
    vm.id = put_id;
    vm.COLUMN_1 = put_column_1;
    vm.COLUMN_2 = put_column_2;
    vm.COLUMN_3 = put_column_3;
    axios({
      method: 'put',
      url: "https://watertrip.ksi.com.tw/AXIOSTEST/Update",
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      data: vm
    })
      .then(
        (response) => {
          console.log(response)
          loadLazyData();

          alert('sueccess');
        }
      );
  }

  function deleteEX() {
    var id = delete_id;

    axios({
      method: 'delete',
      url: "https://watertrip.ksi.com.tw/AXIOSTEST/Delete",
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      data: { id: id }
    })
      .then(
        (response) => {
          console.log(response)
          loadLazyData();
          alert('sueccess');
        }
      );
  }
  return (
    <div className="fontstyle">
      <div className="rowshell">
        <div className="datatablewidth">
          <DataTable value={customers} columns={columnsDetail} lazy totalRecord={totalRecords} loading={loading} filters={filters} onFilter={onFilter}
            sortField={sortField} sortOrder={sortOrder} onSort={onSort}

            selection={selections} onSelectionChange={(value) => {
              setSelections([...value])
            }}
          />
        </div>
        <div className="tempdiv">
          <button className="btn btn-primary" onClick={() => getEX()}>GET / 取得清單</button>

          <br></br>
          <br></br>
          <hr></hr>
          <br></br>

          <div className="">
            <label className="labelstype">column_1</label> 
            <Input value={post_column_1} setValue={setpost_column_Value1} type="text" />
            <label className="labelstype">column_2</label> 
            <Input value={post_column_2} setValue={setpost_column_Value2} type="text" />
            <label className="labelstype">column_3</label> 
            <Input value={post_column_3} setValue={setpost_column_Value3} type="text" />
            <br></br>
            <button className="btn btn-primary" onClick={() => postEX()}>POST / 新增資料</button>
          </div>
          <br></br>
          <br></br>
          <hr></hr>
          <br></br>
            <label className="labelstype">________id</label> 
            <Input value={put_id} setValue={setput_id} type="text" />
            <label className="labelstype">column_1</label> 
            <Input value={put_column_1} setValue={setput_column_Value1} type="text" />
            <label className="labelstype">column_2</label> 
            <Input value={put_column_2} setValue={setput_column_Value2} type="text" />
            <label className="labelstype">column_3</label> 
            <Input value={put_column_3} setValue={setput_column_Value3} type="text" />
            <br></br>

          <button className="btn btn-primary" onClick={() => putEX()}>PUT / 修改資料</button>
          <br></br>
          <br></br>
          <hr></hr>
          <br></br>
          
            <label className="labelstype">________id</label> 
            <Input value={delete_id} setValue={setdelete_id} type="text" />
          <br></br>
          <button className="btn btn-primary" onClick={() => deleteEX()}>DELETE / 刪除資料</button>
        </div>
      </div>
      <div>
        <br></br>
        <br></br>
        <hr></hr>
        <br></br>
        <label >
          【引入方式】
          <br></br>
          import axios from "axios";
          <br></br>
          <br></br>
          【使用方式】
          <br></br>
          axios({'{'}
          <br></br>
          {'　'}method: 'put',<span className='redcolor'>//get/put/post/delete</span>
          <br></br>
          {'　'}url: "https://watertrip.ksi.com.tw/AXIOSTEST/Update",<span className='redcolor'>//api路徑</span>
          <br></br>
          {'　'}headers: {'{'}'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' {'}'},  <span className='redcolor'>//get可不使用</span>
          <br></br>
          {'　'}data: vm <span className='redcolor'>//api參數 ， get可不使用</span>
          <br></br>
          {'}'})
          <br></br>
          .then(
          <br></br>
          {'　'}(response) ={'>'} {'{'}
          <br></br>
          {'　　'}<span className='redcolor'>//呼叫完成後欲執行的內容放置</span>
          <br></br>
          {'　　'}console.log(response); <span className='redcolor'>//response 為後端API回傳結果</span>
          <br></br>
          {'　'}{'}'}
          <br></br>
          );
          <br></br>
        </label>
      </div>
    </div>
  );
}

export default Index;