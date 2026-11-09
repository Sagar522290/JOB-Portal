import { createSlice } from "@reduxjs/toolkit";

const companySlice = createSlice({
    name: "company",
    initialState: {
        companies: [],
        singleCompany: null,
        loading: false,
    },
    reducers: {
        setCompanies: (state, action) => {
            state.companies = Array.isArray(action.payload) ? action.payload : [];
        },
        setSingleCompany: (state, action) => {
            state.singleCompany = action.payload;
        },
        setCompanyLoading: (state, action) => {
            state.loading = action.payload;
        },
    },
});

export const { setCompanies, setSingleCompany, setCompanyLoading } = companySlice.actions;
export default companySlice.reducer;
