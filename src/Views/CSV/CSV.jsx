import React from "react";
import ExcelJs from "exceljs";

function ExportCSV(_filename,_columns,_rows) {
    const workbook = new ExcelJs.Workbook();
    const sheet = workbook.addWorksheet(_filename);

    const newColumns=[];
    for (let i = 0; i < _columns.length; i++) {
        newColumns.push({name:_columns[i]});
    } 

    sheet.addTable({
      name: "table名稱", 
      ref: "A1", //從A1開始
      columns: newColumns,
      rows: _rows
    });
         
    // 表格裡面的資料都填寫完成之後，訂出下載的callback function
    // 異步的等待他處理完之後，創建url與連結，觸發下載
    workbook.csv.writeBuffer().then((content) => {
        var csv = "\uFEFF" + content; //定义文件内容，类型必须为Blob 否则createObjectURL会报错 

      const link = document.createElement("a");
      const blobData = new Blob([csv], {type: 'text/plain'});
      link.download = _filename+".csv";
      link.href = URL.createObjectURL(blobData);
      link.click();
    });
}

export default ExportCSV;
