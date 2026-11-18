import axios from "axios";
import { APPLICATION_HOST } from "../../config";

const axiosInstance = axios.create({
  baseURL: APPLICATION_HOST,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("eashop_access_token");
    const isAuthEndpoint =
      config.url?.includes("auth/login") ||
      config.url?.includes("auth/register");

    if (token && !isAuthEndpoint) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default axiosInstance;
