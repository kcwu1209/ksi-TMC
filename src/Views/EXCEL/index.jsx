import React from "react";
import ExportExcel from "../../CustomHook/EXCEL";
import excelEX from '../../Views/EXCEL/excelEX.jpg';

import './table.css';

const Index = () => {
  function onClick() {
    const filename = "測試EXCEL";

    const datas = [
      {
        cell: 'A2',
        text: '各機車廠機種別產銷統計表',
        mergeCells: 'A2:L2',
        alignment: { vertical: 'middle', horizontal: 'center' },
        font: { name: 'Comic Sans MS', family: 4, size: 16, color: { argb: 'FFFF0000' } }
      },
      {
        cell: 'C3',
        text: '2015年5月',
      },
      {
        cell: 'L3',
        text: 'PAGE:1',
        alignment: { vertical: 'middle', horizontal: 'right' },
      },

      {
        cell: 'A4',
        text: '公司名',
        mergeCells: 'A4:A5',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'B4',
        text: '分類',
        mergeCells: 'B4:B5',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'C4',
        text: '機種別',
        mergeCells: 'C4:C5',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'D4',
        text: '排氣量',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'E4',
        text: '生產台數',
        mergeCells: 'E4:F4',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'G4',
        text: '內銷數量',
        mergeCells: 'G4:H4',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'I4',
        text: '外銷數量',
        mergeCells: 'I4:J4',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'K4',
        text: '內外銷合計',
        mergeCells: 'K4:L4',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },


      {
        cell: 'D5',
        text: '瓦數',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'E5',
        text: '本月',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'F5',
        text: '年累計',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'G5',
        text: '本月',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'H5',
        text: '年累計',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'I5',
        text: '本月',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'J5',
        text: '年累計',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'K5',
        text: '本月',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'L5',
        text: '年累計',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },




      {
        cell: 'A6',
        text: ' ',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'B6',
        text: '速克達',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C6',
        text: '速克達',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D6',
        text: '50CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E6',
        text: 337,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F6',
        text: -2316,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G6',
        text: 0,
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H6',
        text: 0,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I6',
        text: 330,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J6',
        text: 2271,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K6',
        text: 330,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L6',
        text: 2271,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A7',
        text: '三',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'B7',
        text: '機車',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C7',
        text: '速克達',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D7',
        text: '100CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E7',
        text: 448,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F7',
        text: 2216,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G7',
        text: 186,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H7',
        text: 1712,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I7',
        text: 121,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J7',
        text: 386,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K7',
        text: 307,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L7',
        text: 2098,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A8',
        text: '陽',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C8',
        text: '速克達',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D8',
        text: '110CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E8',
        text: 2764,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F8',
        text: 9461,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G8',
        text: 2784,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H8',
        text: 9384,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I8',
        text: 2,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J8',
        text: 44,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K8',
        text: 2786,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L8',
        text: 9428,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A9',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C9',
        text: '速克達',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D9',
        text: '125CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E9',
        text: 6719,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F9',
        text: 28336,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G9',
        text: 5116,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H9',
        text: 21061,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I9',
        text: 1736,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J9',
        text: 7175,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K9',
        text: 6852,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L9',
        text: 28236,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A10',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C10',
        text: '速克達',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D10',
        text: '150CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E10',
        text: 1249,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F10',
        text: 5189,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G10',
        text: 1175,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H10',
        text: 4945,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I10',
        text: 41,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J10',
        text: 152,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K10',
        text: 1216,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L10',
        text: 5097,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A11',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C11',
        text: '速克達',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D11',
        text: '180CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E11',
        text: 224,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F11',
        text: 2445,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G11',
        text: 34,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H11',
        text: 181,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I11',
        text: 339,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J11',
        text: 2263,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K11',
        text: 373,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L11',
        text: 2444,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A12',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C12',
        text: '速克達',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D12',
        text: '250CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E12',
        text: 36,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F12',
        text: 1473,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G12',
        text: 0,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H12',
        text: 8,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I12',
        text: 204,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J12',
        text: 1461,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K12',
        text: 204,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L12',
        text: 1469,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A13',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C13',
        text: '速克達',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D13',
        text: '300CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E13',
        text: 535,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F13',
        text: 3057,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G13',
        text: 68,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H13',
        text: 508,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I13',
        text: 575,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J13',
        text: 2443,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K13',
        text: 643,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L13',
        text: 2951,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A14',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C14',
        text: '速克達',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D14',
        text: '400CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E14',
        text: 85,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F14',
        text: 545,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G14',
        text: 34,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H14',
        text: 242,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I14',
        text: 115,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J14',
        text: 320,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K14',
        text: 149,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L14',
        text: 562,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A15',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C15',
        text: '速克達',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D15',
        text: '600CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E15',
        text: 153,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F15',
        text: 720,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G15',
        text: 0,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H15',
        text: 0,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I15',
        text: 160,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J15',
        text: 745,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K15',
        text: 160,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L15',
        text: 745,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A16',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'B16',
        text: '跨騎式',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C16',
        text: '國民車',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D16',
        text: '100CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E16',
        text: 124,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F16',
        text: 424,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G16',
        text: 95,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H16',
        text: 359,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I16',
        text: 38,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J16',
        text: 92,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K16',
        text: 133,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L16',
        text: 451,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A17',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'B17',
        text: '機車',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C17',
        text: '跑車',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D17',
        text: '125CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E17',
        text: 89,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F17',
        text: 442,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G17',
        text: 29,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H17',
        text: 263,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I17',
        text: 40,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J17',
        text: 160,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K17',
        text: 69,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L17',
        text: 423,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A18',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C18',
        text: '跑車',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D18',
        text: '150CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E18',
        text: 203,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F18',
        text: 852,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G18',
        text: 196,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H18',
        text: 647,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I18',
        text: 75,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J18',
        text: 166,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K18',
        text: 271,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L18',
        text: 813,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A19',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C19',
        text: '跑車',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D19',
        text: '250CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E19',
        text: 50,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F19',
        text: 496,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G19',
        text: 37,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H19',
        text: 144,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I19',
        text: 0,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J19',
        text: 308,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K19',
        text: 37,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L19',
        text: 452,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A20',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C20',
        text: '跑車',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D20',
        text: '300CC',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E20',
        text: 305,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F20',
        text: 1059,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G20',
        text: 219,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H20',
        text: 956,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I20',
        text: 0,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J20',
        text: 0,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K20',
        text: 219,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L20',
        text: 956,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },
      {
        cell: 'A21',
        text: '',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'B21',
        text: '一般',
        alignment: { vertical: 'middle', horizontal: 'center' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'C21',
        text: '機車小計',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'D21',
        text: '',

        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'E21',
        text: 13321,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'F21',
        text: 59031,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'G21',
        text: 9973,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'H21',
        text: 40410,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'I21',
        text: 3776,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'J21',
        text: 17986,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'K21',
        text: 13749,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      }, {
        cell: 'L21',
        text: 58396,
        numFmt: '#,##;[Red]\-#,##',
        alignment: { vertical: 'middle', horizontal: 'right' },
        border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
      },


    ];

    ExportExcel(filename, datas);
  }

  return (
    <div className="fontstyle">
      <br></br>
      <br></br>
      <img width="700px" src={excelEX}></img>
      <br></br>
      <br></br>
      <label>

        <br></br>
        【引入方式】
        <br></br>
        import ExportExcel from "../../CustomHook/EXCEL";
        <br></br>
        <br></br>
        【使用方式】
        <br></br>
        const datas="完整內容請參考程式碼內的datas";
        <br></br>
        const filename = "測試EXCEL";
        <br></br>
        ExportExcel(filename, datas)
        <br></br>
      </label>
      <br></br>
      <br></br>
      <label>
        【屬性說明】
        <br></br>
        const datas = [data,data…]
        <br></br>
        <br></br>
        data=
        <br></br>
        {'{ '}
        <br></br>
        cell : 'A4',
        <br></br>
        text : '公司名',
        <br></br>
        mergeCells : 'A4:A5',
        <br></br>
        alignment : {'{'} vertical : 'middle', horizontal: 'center' {'}'},
        <br></br>
        border : {'{'} top : {'{'}style:'thin'{'}'},left: {'{'}style:'thin'{'}'},bottom: {'{'}style:'thin'{'}'},right: {'{'}style:'thin'{'}'} {'}'},
        <br></br>
        font : {'{'} name: 'Comic Sans MS', size: 16,color:{'{'} argb: 'FFFF0000'{'}'}  {'}'}
        <br></br>
        {'} '}
        <br></br>
        <br></br>
        cell : EXCEL欄位
        <br></br>
        <br></br>
        text : 顯示值
        <br></br>
        <br></br>
        mergeCells : 合併儲存格範圍
        <br></br>
        <br></br>
        alignment : 文字對齊
        <br></br>
        <table><thead><tr><th>屬性</th><th>描述</th><th>範例值</th></tr></thead><tbody><tr><td>vertical </td><td>垂直</td><td><ul dir="auto"><li>top</li><li>middle</li><li>bottom </li></ul></td></tr><tr><td>horizontal </td><td>水平</td><td><ul dir="auto"><li>left</li><li>center</li><li>right </li></ul></td></tr><tr><td>wrapText </td><td>自動換行</td><td>true </td></tr></tbody></table>
        <br></br>
        <br></br>
        border : 邊框
        <br></br>
        <table>
          <thead>
            <tr>
              <th>屬性</th>
              <th>描述</th><th>範例值
              </th></tr></thead><tbody><tr><td>top </td><td width="">上邊框</td><td width="">{'{'}style:'thin'{'}'}</td></tr><tr><td>left </td><td>左邊框</td><td>{'{'}style:'thin'{'}'}</td></tr><tr><td>bottom </td><td>下邊框</td><td>{'{'}style:'thin'{'}'}</td></tr><tr><td>right </td><td>右邊框</td><td>{'{'}style:'thin'{'}'}</td></tr></tbody></table>

        <br></br>
        <table>
          <thead>
            <tr><th>屬性</th><th>描述</th><th>範例值</th></tr></thead><tbody><tr><td>style</td><td width="">邊框樣式</td><td width=""><ul dir="auto">
              <li>thin</li>
              <li>dotted</li>
              <li>dashDot</li>
              <li>hair</li>
              <li>dashDotDot</li>
              <li>slantDashDot</li>
              <li>mediumDashed</li>
              <li>mediumDashDotDot</li>
              <li>mediumDashDot</li>
              <li>medium</li>
              <li>double</li>
              <li>thick</li>
            </ul></td></tr>
          </tbody>
        </table>
        <br></br>
        <br></br>
        font : 文字格式
        <table>
          <thead>
            <tr>
              <th>屬性</th>
              <th>描述</th>
              <th>範例值</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>name</td>
              <td width="">字型。</td>
              <td width="600">'Arial', 'Calibri', etc.</td>
            </tr>
            <tr>
              <td>size</td>
              <td>字體大小 </td>
              <td>9, 10, 12, 16, etc.</td>
            </tr>
            <tr>
              <td>color</td>
              <td>顏色，ARGB</td>
              <td>{'{'} argb: 'FFFF0000'{'}'}</td>
            </tr>
            <tr>
              <td>bold</td>
              <td>字體 <strong>粗細</strong></td>
              <td>true, false</td>
            </tr>
            <tr>
              <td>italic</td>
              <td>字體 <em>倾斜</em></td>
              <td>true, false</td>
            </tr>
            <tr>
              <td>underline</td>
              <td>字體 底線</td>
              <td>true, false, 'none', 'single', 'double', 'singleAccounting', 'doubleAccounting'</td>
            </tr>
            <tr>
              <td>strike</td>
              <td>字體 <strike>刪除線</strike></td>
              <td>true, false</td>
            </tr>
            <tr>
              <td>outline</td>
              <td>字體輪廓</td>
              <td>true, false</td>
            </tr>
            <tr>
              <td>vertAlign</td>
              <td>垂直對齊</td>
              <td>'superscript', 'subscript'</td>
            </tr>
          </tbody>
        </table>
        <br></br>
        <br></br>

        numFmt : 數字格式
        <table>
          <thead>
            <tr>
              <th>描述</th>
              <th>範例值</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td width="">千分位</td>
              <td width="200">'#,##;'</td>
            </tr>
            <tr>
              <td width="">小數點(四捨五入)</td>
              <td width="200">'0.00'</td>
            </tr>
            <tr>
              <td width="">負數紅字</td>
              <td width="200">'[Red]\-0'</td>
            </tr>
            <tr>
              <td width="200">正負數共用用【;】區分</td>
              <td width="300">'#,##;[Red]\-#,##'</td>
            </tr>
            <tr>
              <td width="300">負數紅字、千分位、小數點同時使用</td>
              <td width="300">'#,##0.00;[Red]\-#,##0.00'</td>
            </tr>
          </tbody>
        </table>
      </label>
      <br></br>
      <br></br>
      <br></br>
      <button className="btn btn-primary" onClick={onClick}> 下載EXCEL </button>
    </div>
  );
}

export default Index;