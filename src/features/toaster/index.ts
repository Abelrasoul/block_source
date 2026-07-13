import { createSlice } from '@reduxjs/toolkit';

const toastSlice = createSlice({
  name: 'toast',
  initialState: {
    message: '',
    visible: false,
  },
  reducers: {
    showToast: (state, action) => {
      console.log("toster show ....");
      
      state.message = action.payload;
      state.visible = true;
    },
    hideToast: state => {
      console.log("toster Hide ....");
      
      state.message = '';
      state.visible = false;
    },
  },
});

export const {showToast, hideToast} = toastSlice.actions;
export default toastSlice.reducer;