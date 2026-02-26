// authSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  scrapDataCount: 0,
  searchStr : ''
};

const authSlice = createSlice({
  name: 'auth',     
  initialState,
  reducers: {
    setAuthenticatedTrue:(state) => {
      state.isAuthenticated = true;
    },


    setScrapDataCount:(state, action) => {
      state.scrapDataCount = action.payload;
    },

    setSearchStr:(state, action) => {
      state.searchStr = action.payload;
    },


    setAuthenticatedFalse:(state) => {
      state.isAuthenticated = false;
    },
    loginSuccess: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
    },
  },
});

export const { loginSuccess, logout,setAuthenticatedTrue,setAuthenticatedFalse, setScrapDataCount, setSearchStr } = authSlice.actions;
export default authSlice.reducer;
