import axios from "axios";
import swal from "../Common/SweetAlert";
import { isEmpty } from "../Common/Function";

const getKey = () => {
  const token = JSON.parse(localStorage.getItem("key"));
  return "Bearer " + token.accessToken;
};
export const BASEURL = import.meta.env.VITE_BASEURL;
export const BACKENDVERSION = import.meta.env.VITE_BACKENDVERSION;

export const COMMONREQUEST = (progNo = "", isQuModal = false) => {
  return axios.create({
    baseURL: BASEURL + `/api/api${progNo}/`,
    headers: {
      FromQuModal: isQuModal,
      Authorization: getKey(),
    },
  });
};

export const OTHERCOMMONREQUEST = axios.create({
  baseURL: BASEURL,
});

/**
 *
 * @param {string} progNo 程式代碼
 * @param {object} postData
 * @returns
 */
export const doQuOther = (progNo, postData, isQuModal = false) => {
  const url = BASEURL + `/api/api${progNo}/QuOther`;
  return new Promise((resolve, reject) => {
    axios
      .post(url, postData, {
        headers: {
          FromQuModal: isQuModal,
          Authorization: getKey(),
        },
      })
      .then((response) => resolve(response.data))
      .catch((error) => {
        reject(error);
      });
  });
};

/**
 *
 * @param {string} progNo 程式代碼
 * @param {object} postData
 * @returns
 */
export const doQuUpdate = (progNo, postData) => {
  const url = BASEURL + `/api/api${progNo}/QuUpdate`;
  return new Promise((resolve, reject) => {
    axios
      .post(url, postData, {
        headers: {
          Authorization: getKey(),
        },
      })
      .then((response) => resolve(response.data))
      .catch((error) => {
        reject(error);
      });
  });
};

/**
 *
 * @param {string} progNo 程式代碼
 * @param {object} postData
 * @returns
 */
export const doQuOther2 = (progNo, postData) => {
  const url = "/api/GSUPPORT_WRITEBACK/WriteBackData";
  return new Promise((resolve, reject) => {
    axios
      .post(url, postData, {
        headers: {
          Authorization: getKey(),
        },
      })
      .then((response) => resolve(response.data))
      .catch((error) => {
        reject(error);
      });
  });
};

/**
 *
 * @param {object} postData
 * @returns {Promise<object>} 伺服器回應的數據。
 */
export const doSignOff = (postData) => {
  const url = BASEURL + `/api/apiSignOff/SendFlow`;
  return new Promise((resolve, reject) => {
    axios
      .post(url, postData, {
        headers: {
          Authorization: getKey(),
        },
      })
      .then((response) => {
        const { msg, link } = response.data;
        if (msg === "") {
          //window.open(link, '_blank');
          resolve(response.data);
        } else {
          //swal.fire(msg, "", "error");
          reject(msg);
        }
      })
      .catch((error) => {
        reject(error);
      });
  });
};

/**
 * @param {*} progNo 程式代碼
 * @param {*} postData
 * @param {*} setOpData
 * @param {*} events 事件
 * @returns
 */
export const doRefreshOpData = (progNo, postData, setOpData, events) => {
  if (isEmpty(postData)) {
    return;
  }

  const url = BASEURL + `/api/api${progNo}/RefreshOpData`;
  axios
    .post(url, postData, {
      headers: {
        Authorization: getKey(),
      },
    })
    .then((response) => {
      let result = response.data;

      setOpData((prevState) => {
        const newState = { ...prevState };
        for (var l_key in newState) {
          for (var l_key2 in result) {
            if (l_key.toUpperCase() == l_key2.toUpperCase())
              newState[l_key] = result[l_key2];
          }
        }

        return newState;
      });

      if (events.doRefreshOpDataed) {
        try {
          events.doRefreshOpDataed(result);
        } catch (err) {
          console.error(err);
        }
      }
    })
    .catch((error) => {
      swal.fire(
        "刷新下拉資料時發生錯誤！" + "\n" + error.response.data,
        "",
        "error"
      );
    });
};
