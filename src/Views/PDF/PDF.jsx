import React from "react";
import axios from "axios";
import cors from "cors";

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
