import { createSlice } from '@reduxjs/toolkit';

export const lazyDatatableSlice = createSlice({
    name: 'lazyDataTable',
    initialState: {
        lazyValue: [],
        lazyLoading: false,
        totalRecords: 0,
    },
    reducers: {
        setLazyValue:(state,action)=>{
            state.lazyValue = action.payload.data;
            state.totalRecords  =action.payload.totalRecords;
        },
        setLazyLoading:(state,action)=>{
            state.lazyLoading = action.payload
        }
    },
});

// export action
export const { setLazyValue,setLazyLoading } = lazyDatatableSlice.actions;

// export reducer
export const lazyDataTableSliceReducer =  lazyDatatableSlice.reducer;

export const clientDatatableSlice = createSlice({
    name: 'clientDataTable',
    initialState: {
        value: [],
        loading:true,
    },
    reducers: {
        updateRow:(state,action)=>{
            state.value[action.payload.rowIndex][action.payload.field] =  action.payload.value;
        },
        addRow:(state,action)=>{
            state.value.splice(action.payload.rowIndex,0,action.payload.value);
        },
        setValue:(state,action)=>{
            state.value = action.payload;
        },
        setLoading:(state,action)=>{
            state.loading = action.payload
        }
    },
});

// export action
export const { updateRow,addRow,addCnt,setValue,setLoading } = clientDatatableSlice.actions;

// export reducer
export const clientDatatableSlicReducer =  clientDatatableSlice.reducer;