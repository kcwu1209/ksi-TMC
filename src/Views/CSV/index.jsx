import React from "react";
import ExportCSV from "../../CustomHook/CSV";

import './table.css';

const Index = () => {
  function onClick() {
    const columns = ["名字", "年齡", "電話"];
    const rows = [["張三", 20, "0912456789"], ["李四", 22, "0933456789"], ["王五", 25, "0955789456"]];
    const filename = "測試CSV";

    ExportCSV(filename, columns, rows);
  }

  return (
    <div className="fontstyle">
      <table className="table">
        <thead>
          <tr>
            <th>名字</th>
            <th>年齡</th>
            <th>電話</th>
          </tr>
        </thead>
        <tbody>
          <tr id="0">
            <td>張三</td>
            <td>20</td>
            <td>0912456789</td>
          </tr>
          <tr id="1">
            <td>李四</td>
            <td>22</td>
            <td>0933456789</td>
          </tr>
          <tr id="2">
            <td>王五</td>
            <td>25</td>
            <td>0955789456</td>
          </tr>
        </tbody>
      </table>

      <br></br>
      <label>
        【引入方式】
        <br></br>
        import ExportCSV from "../../CustomHook/CSV";
        <br></br>
        <br></br>
        【使用方式】
        <br></br>
        const columns=["名字", "年齡" ,"電話"];
        <br></br>
        const rows=[["AAA", 20, "0987654321"],["BBB", 23, "0912345678"],["CCC", 23, "0912345678"]];
        <br></br>
        const filename="測試CSV";
        <br></br>
        ExportCSV(filename,columns,rows);
      </label>
      <br></br>
      <br></br>
      <button className="btn btn-primary" onClick={onClick}> 下載CSV </button>
    </div>
  );
}

export default Index;