import axios from "axios";

/**
 * 匯出PDF
 * @param {string} _filename 檔案名稱
 * @param {string} _url 下載PDF的API路徑
 */
function ExportPDF(_filename,_url) {
    const link = document.createElement("a");
    link.target = "_blank";
    link.download = _filename+".pdf";
    axios.defaults.headers.post['Content-Type'] ='application/x-www-form-urlencoded'
    axios
      .get(_url, {
        responseType: "blob",
      })
      .then((res) => {
        link.href = URL.createObjectURL(
          new Blob([res.data], { type: "application/pdf" })
        );
        link.click();
      });
}

export default ExportPDF;
