import { api } from "./api";

export const createQuotationRequest = async (payload: Record<string, unknown>) => {
    const res = await api.post("/items/quotation_requests", payload);
    return res.data;
};

export const getMyActiveOffers = async (userId: string) => {
    const res = await api.get("/items/quotation_requests", {
        params: {
            "filter[user_created][_eq]": userId,
            "filter[request_status][_eq]": "quoted",
            sort: "-date_created",
        },
    });
    return res.data.data || [];
};