import { configureStore } from '@reduxjs/toolkit';
import { lazyDataTableSliceReducer, clientDatatableSlicReducer } from './slice/DataTable';
import { dataTableApi } from './service/DataTable';
import { mdLayoutSliceReducer } from './slice/MDLayout';
import { MenuSliceReducer } from './slice/Menu';

export const store = configureStore({
  reducer: {
    //要把各個rtk-Query的reducer引進
    [dataTableApi.reducerPath]: dataTableApi.reducer,
    lazyDataTable: lazyDataTableSliceReducer,
    clientDataTable: clientDatatableSlicReducer,
    mdLayout: mdLayoutSliceReducer,
    menu: MenuSliceReducer
  },
  //使用 api middleware 可以啟用 caching、invalidation、polling 功能。
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(dataTableApi.middleware),
});