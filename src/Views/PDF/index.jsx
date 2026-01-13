import React from "react";
import ExportPDF from "../../CustomHook/PDF";

const Index = () => {

  function onClick() {
    const url = "https://watertrip.ksi.com.tw/Manual/Download/1";
    const filename = "測試PDF下載";

    ExportPDF(filename, url);
  }
  return (
    <div className=" fontstyle">
      <label>
        【引入方式】
        <br></br>
        import ExportPDF from "../../CustomHook/PDF";
      </label>
      <br></br>
      <br></br>
      <label>
        【使用方式】
        <br></br>
        const fil ename="測試PDF下載";
        <br></br>
        const url="https://watertrip.ksi.com.tw/Manual/Download/1";
      </label>
      <br></br>
      <label>
        ExportPDF(filename,url);
      </label>
      <br></br>
      <br></br>
      <button className="btn btn-primary" onClick={onClick}> 下載PDF </button>
    </div>
  );
}

export default Index;