
import {  createSlice } from "@reduxjs/toolkit";


;

const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: null,
    loading: true,
    error: null,
  },

  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.loading = false;
      state.error = null;
    },

    clearUser: (state) => {
      state.user = null;
      state.loading = false;
      state.error = null;
    },

    updateCredits: (state, action) => {
      if (state.user && typeof action.payload === "number") {
        state.user.credits = action.payload;
      }
    },
  },
});

export const { setUser, clearUser, updateCredits } = authSlice.actions;
export default authSlice.reducer;