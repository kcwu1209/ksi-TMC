import I18N from "../../CustomHook/I18N"

const MyComponent = () => {

  const i18nProps = I18N();

  return (
    <div className="App fontstyle">

      <table className="table">
        <thead>
          <tr>
            <th>中文</th>
            <th>英文</th>
            <th>法文</th>
          </tr>
        </thead>
        <tbody>
          <tr id="0">
            <td>姓名</td>
            <td>Name</td>
            <td>Nom</td>
          </tr>
          <tr id="1">
            <td>語言名稱</td>
            <td>Language Name</td>
            <td>Nom de la langue</td>
          </tr>
        </tbody>
      </table>
      <br></br>
      <br></br>
      <h1>
        {i18nProps.t("name")}
      </h1>
      <h1>{i18nProps.t("languageName")}</h1>
      <br></br>
      <br></br>
      <div>
        <button className="btn btn-primary" onClick={() => i18nProps.changeLanguage("tw")}>切換成中文</button>
        <button className="btn btn-primary" onClick={() => i18nProps.changeLanguage("en")}>切換成英文</button>
        <button className="btn btn-primary" onClick={() => i18nProps.changeLanguage("fr")}>切換成法文</button>
      </div>
      <br></br>
      <label>
        【引入方式】
        <br></br>
        import I18N from "../../CustomHook/I18N";
        <br></br>
        <br></br>
        【使用方式】
        <br></br>
        step 1.1 : 在public新增locales資料夾
        <br></br>
        step 1.2 : 並於該資料夾內新增json檔案，檔案名稱可自行定義，但需要與改變語系的方法：changeLanguage內的參數字串相同
        <br></br>
        <label>　　　　　如 changeLanguage("tw") ， json檔案名稱為 tw.json
        </label>
        <br></br>
        <br></br>
        step 2　: const i18nProps =I18N();
        <br></br>
        step 3　: {i18nProps.t("ex")};
        <br></br>
        step 4　: 改變語系的方法為：i18nProps.changeLanguage("tw");
        <br></br>
        step 5　: 若需要調整語系檔案讀取路徑，請對I18N/i18n.js中的loadPath的值進行調整
      </label>
      <br></br>
      <br></br>
    </div>
  );
};

export default MyComponent;