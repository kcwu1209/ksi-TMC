
import { useEffect, useState } from "react";
import axios from "axios";

//UI
import './ex.css';
import logo from '../../Views/EX/logo.png';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faCircleInfo as OpIcon } from '@fortawesome/free-solid-svg-icons'
import { faFolder, faCircleArrowRight } from '@fortawesome/free-solid-svg-icons'

//MENU
import Menu from "../../Component/Menu";
const MenuIcon = <FontAwesomeIcon icon={faBars} className='left mr-2' />;
const OptionIcon = <FontAwesomeIcon icon={OpIcon} className="text-[#8786c0]" />;

//TREE
import Tree from '../../Component/Tree';
const Folder = <FontAwesomeIcon icon={faFolder} className="text-yellow-400" />;
const leaf = <FontAwesomeIcon icon={faCircleArrowRight} className="text-[#8786c0]" />;

//INPUT
import Input from "../../Component/Input";

//DATATABLE
import generateData from "../DataTable/generateData";
import DataTable from "../../Component/Datatable";
const clientRows = generateData(52);

let rowsFaker = [];
rowsFaker.push({
  "COLUMN_1": '甲',
  "COLUMN_2": '男',
  "COLUMN_3": '2024/01/01',
  "field": 1
});
rowsFaker.push({
  "COLUMN_1": '乙',
  "COLUMN_2": '男',
  "COLUMN_3": '2024/02/01',
  "field": 2
});
rowsFaker.push({
  "COLUMN_1": '丙',
  "COLUMN_2": '男',
  "COLUMN_3": '2024/03/01',
  "field": 3
});
const clientRowsDetail = rowsFaker;


const clientColumns = [
  {
    field: 'name',
    header: 'Name',
    sortable: true,
    width: '120px',
    filter: true,
    editable: true
  },
  {
    field: 'country',
    header: 'Country',
    sortable: true,
    width: '200px',
    frozen: true,
    alignFrozen: 'left'
  },
  {
    field: 'company',
    header: 'Company',
    width: '200px',
  },
  {
    field: 'representative',
    header: 'Representative',
    width: '100px',
  },

]

const clientColumnsDetail = [
  {
    selectable: true,
    frozenable: true,
    width: '100px',
  },
  {
    deletable: true,
    width: '100px',
    frozenable: true,
  },
  {
    field: 'columN_1',
    header: 'Name',
    width: '100px',
    filter: true,
    sortable: true
  },
  {
    field: 'columN_2',
    header: 'basic',
    width: '100px',
    sortable: true
  },
  {
    field: 'columN_3',
    header: 'birtherday',
    width: '150px',
  },

]

const reorderClientColumns = [
  {
    rowReorder: true,
    width: '100px',
    sortable: true
  },
  {
    field: 'name',
    header: 'Name',
    width: '100px',
    sortable: true,
    filter: true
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

//MODAL
import Modal from "../../Component/Modal";
import CheckboxGroup from "../../Component/Checkbox";
import { faker } from '@faker-js/faker';
const items1 = [];
for (let i = 0; i < 5; i++) {
  const name = faker.person.fullName();
  items1.push({
    text: name,
    value: i,
    disabled: false,
    selected: false
  })
}

//radio
import RadioGroup from '../../Component/Radio';
const itemsRadio = [
  {
    text: "男",
    value: "男",
    disabled: false
  },
  {
    text: "女",
    value: "女",
    disabled: false
  },
];


const Index = () => {
  //input
  const [textValue, setTextValue] = useState('');
  const [dateValue, setDateValue] = useState('1999-01-01');

  //MENU
  const items = [
    {
      label: "用戶編輯",
      icon: OptionIcon,
      url: "https://www.google.com.tw",
      function: () => alert("用戶編輯"),
      type: "url"
    },
    {
      label: "LOGOUT",
      icon: OptionIcon,
      url: "",
      function: () => alert("LOGOUT"),
      type: "func"
    },
  ]

  //TREE
  const treeData = [
    {
      label: '方法',
      id: 1,
      icon: Folder,
      children: [
        {
          label: '第二層',
          id: 2,
          icon: Folder,
          children: [
            {
              label: 'alert 甲乙丙',
              id: 274,
              func: () => alert('甲乙丙'),
              icon: leaf
            },
            {
              label: 'alert 甲乙丙丁戊己',
              id: 264,
              func: () => alert('甲乙丙丁戊己'),
              icon: leaf
            },
            {
              label: '第三層',
              id: 28944,
              func: () => alert('test'),
              icon: Folder,
              children: [
                {
                  label: 'alert XYZ',
                  id: 278904,
                  icon: leaf,
                  func: () => alert('XYZ'),
                },
                {
                  label: 'alert 123456789',
                  id: 27890464,
                  icon: leaf,
                  func: () => alert('123456789'),
                }
              ]
            }
          ]
        },
        {
          label: '開新視窗進入google',
          id: 4,
          func: () => window.open('https://www.google.com.tw'),
          icon: leaf
        }
      ]
    },
    {
      label: 'URL',
      id: 1,
      icon: Folder,
      children: [
        {
          label: '元件',
          id: 11,
          icon: Folder,
          children: [
            {
              label: 'Input',
              id: 111,
              url: "/Input?SubHeaderText=%E5%85%83%E4%BB%B6-Input",
              icon: leaf,
            },
            {
              label: 'Checkbox',
              id: 112,
              url: "/Checkbox?SubHeaderText=%E5%85%83%E4%BB%B6-Checkbox",
              icon: leaf,
            }
          ]
        },
        {
          label: 'CustomHook',
          id: 12,
          icon: Folder,
          children: [
            {
              label: 'CSV',
              id: 121,
              url: "/CSV?SubHeaderText=CustomHook-CSV",
              icon: leaf
            },
            {
              label: 'PDF',
              id: 122,
              url: "/PDF?SubHeaderText=CustomHook-PDF",
              icon: leaf
            },
          ]
        },
      ]
    }
  ];
  const [Data, setData] = useState([...treeData]);
  const handleDrop = (data) => {
    console.log(data)
  }

  //DATATABLE
  const [rows, setRows] = useState([...clientRows]);
  const [rowsDeatail, setRowsDetail] = useState([...clientRowsDetail]);
  const [columns, setColumns] = useState([...clientColumns]);
  const [columnsDetail, setColumnsDetail] = useState([...clientColumnsDetail]);
  const [pageSize, setPageSize] = useState(5);
  const [page, setPage] = useState(0);
  const onEditCellComplete = (value, field, rowIndex) => {
    rows[rowIndex][field] = value;
    setRows([...rows]);
  }
  const onEditCellCompleteDetail = (e, value, field, rowIndex) => {
    rows[rowIndex][field] = value;
    setRows([...rows]);
  }
  const onDelete = (data) => {
    deleteEX(data.id);
    loadLazyData();
  }

  //DATATABLE2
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
  function postEX() {
    var vm = {};
    vm.COLUMN_1 = textValue;
    vm.COLUMN_2 = basicSelectedValue;
    vm.COLUMN_3 = dateValue;
    axios({
      method: 'post',
      url: "https://watertrip.ksi.com.tw/AXIOSTEST/Create",
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      data: vm
    })
      .then(
        (response) => {
          loadLazyData();
          alert('sueccess');
        }
      );

  }

  function deleteEX(id) {
    axios({
      method: 'delete',
      url: "https://watertrip.ksi.com.tw/AXIOSTEST/Delete",
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      data: { id: id }
    })
      .then(
        (response) => {
          console.log(response)
          getEX();
          alert('sueccess');
        }
      );
  }

  //modal
  const [show, setShow] = useState(false);
  const Cancel = () => {
    return true;
  };
  const OnOpen = () => {
  };
  const OnClose = () => {
  };
  const openFunction = () => {
    OnOpen();
    setShow(true);
  }
  const ModalProps = {
    title: "測試1",
    show: show,
    setShow: setShow,
    cancel: Cancel,
    onOpen: OnOpen,
    onClose: OnClose
  }

  //radio
  const [basicSelectedValue, setBasicSelectedValue] = useState("男");


  useEffect(() => {
    loadLazyData();
  }, [page, pageSize, filters, sortField, sortOrder]);
  return (
    <div>
      <nav className="nav border">
        <div className="floatleft">
          <img className="exlogo" src={logo}></img>
        </div>
        <div className="menuex flex flex-wrap gap-5">
          <Menu btntext="Menu" icon={MenuIcon} data={items} position="right" />
        </div>
      </nav>

      <main>
        <div className="maindiv border ">
          <div className="treediv border floatleft margin-r-1p">
            <div style={{ height: "100%", width: "100%" }}>
              <Tree data={Data} setValue={setData} onDrop={handleDrop} draggable />
            </div>
          </div>
          <div className="sectiondiv border floatleft margin-l-1p">
            <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-2" onClick={openFunction}>
              新增
            </button>
            <Modal {...ModalProps}  >
              <div>
                <div className="border creatediv"> 
                <div className='displayflex'>
                  <div className="width-33p  col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
                    <h3>name</h3>
                    <Input value={textValue} setValue={setTextValue} type="text" placeholder="" />
                  </div>

                  <div className="width-33p my-2">
                    <h3>Basic</h3>
                    <RadioGroup items={itemsRadio} selectedValue={basicSelectedValue} onSelectedValue={setBasicSelectedValue} />
                  </div>
                  <div className="width-33p col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
                    <h3>birtherday</h3>
                    <Input value={dateValue} setValue={setDateValue} type="date" id="post_column_3" />
                  </div>
                </div>
                <br></br>
                <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-2" onClick={() => postEX()}>
                  新增資料
                </button>
                </div>
                <br></br>
                <div className="datatablediv ">
                  <label>detail</label>
                  <DataTable value={customers} columns={columnsDetail} lazy totalRecord={totalRecords} loading={loading} filters={filters} onFilter={onFilter}
                    sortField={sortField} sortOrder={sortOrder} onSort={onSort}
                    onDelete={onDelete}
                    selectable selectionMode="checkbox"
                    selection={selections} onSelectionChange={(value) => {
                      setSelections([...value])
                    }}
                    paginator pageSize={pageSize} page={page} onPageChange={handlePageChange} onPageSizeChange={handlePageSizeChange} rowsPerPageOptions={[5, 20, 50]} />
                </div>

              </div>
            </Modal>

            <div className="datatablediv ">
              <DataTable value={clientRows} columns={columns} onCellEditComplete={onEditCellComplete} scrollable scrollHeight={"550px"} paginator pageSize={pageSize} rowsPerPageOptions={[5, 20, 50]} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Index;