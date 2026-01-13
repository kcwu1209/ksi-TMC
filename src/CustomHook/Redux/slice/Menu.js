import { createSlice } from '@reduxjs/toolkit';


export const MenuSlice = createSlice({
    name: 'menu',
    initialState: {
        menu: [],
    },
    reducers: {
        setMenuData: (state, action) => {
            state.menu = action.payload;
        },

    },
});

// export action
export const { setMenuData } = MenuSlice.actions;

// export reducer
export const MenuSliceReducer = MenuSlice.reducer;