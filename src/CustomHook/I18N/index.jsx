import { useTranslation } from "react-i18next";
import './i18n';

/**
 * 初始化I18N
 * @returns 回傳必要物件
 */
function initI18N(){
  const { t, i18n } = useTranslation();
  const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
  };

  const obj = {
    t:t,
    i18n:i18n,
    changeLanguage:changeLanguage,
  };

  return obj;
}

export default initI18N;