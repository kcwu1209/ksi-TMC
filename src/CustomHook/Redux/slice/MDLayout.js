import { createSlice } from '@reduxjs/toolkit';
import _ from 'lodash-es'

export const mdLayoutSlice = createSlice({
    name: 'mdLayout',
    initialState: {
        detailsData_old:[],
        details:[]
    },
    reducers: {
        loadDetails:(state,action)=>{
            state.details = action.payload;
        },
        loadDetailsData:(state,action)=>{
            state.detailsData_old = [...state.detailsData_old,action.payload.detailsData];
        },
        clearDetailsData:(state)=>{
            state.detailsData_old= [];
        }
    },
});

// export action
export const { loadDetails,loadDetailsData,clearDetailsData } = mdLayoutSlice.actions;

// export reducer
export const mdLayoutSliceReducer =  mdLayoutSlice.reducer;