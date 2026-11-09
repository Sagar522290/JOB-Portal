import axios from "axios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setCompanyLoading, setSingleCompany } from "../redux/companySlice";
import { COMPANY_API_END_POINT } from "../utils/constant";

const useGetCompanyById = (companyId) => {
    const dispatch = useDispatch();

    useEffect(() => {
        if (!companyId) {
            dispatch(setSingleCompany(null));
            return;
        }

        const fetchCompany = async () => {
            dispatch(setSingleCompany(null));
            dispatch(setCompanyLoading(true));

            try {
                const response = await axios.get(`${COMPANY_API_END_POINT}/get/${companyId}`, {
                    withCredentials: true
                });

                if (response.data.success) {
                    dispatch(setSingleCompany(response.data.company));
                }
            } catch (error) {
                console.log(error);
                dispatch(setSingleCompany(null));
            } finally {
                dispatch(setCompanyLoading(false));
            }
        };

        fetchCompany();
    }, [dispatch, companyId]);
};

export default useGetCompanyById;