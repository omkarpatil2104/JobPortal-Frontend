import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  admin: null,
  token: null,
  isAuthenticated: false,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    adminLoginSuccess: (state, action) => {
    //   state.admin = action.payload.admin;
    //   state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    adminLogout: (state) => {
    //   state.admin = null;
    //   state.token = null;
      state.isAuthenticated = false;
    },
    setAdminAuthenticated: (state, action) => {
      state.isAuthenticated = action.payload;
    },
  },
});

export const { adminLoginSuccess, adminLogout, setAdminAuthenticated } = adminSlice.actions;
export default adminSlice.reducer;