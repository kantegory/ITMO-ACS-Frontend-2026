import axios from "axios";

export const api = axios.create({
    baseURL: "/api",
    timeout: 10000
});

export function errorMessage(error, fallback) {
    const response = error?.response;
    if (response?.status < 500 && typeof response.data === "string") {
        return response.data;
    }
    return fallback;
}
