import axios from "axios";
import { APPLICATION_HOST } from "../../config";

const axiosInstance = axios.create({
  baseURL: APPLICATION_HOST,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 65000,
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

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (!config) return Promise.reject(error);

    config._retryCount = config._retryCount || 0;
    const maxRetries = 2;

    const isColdStartError =
      error.code === "ECONNABORTED" ||
      !error.response ||
      [502, 503, 504].includes(error.response.status);

    if (isColdStartError && config._retryCount < maxRetries) {
      config._retryCount += 1;

      await new Promise((resolve) => setTimeout(resolve, 3000));
      return axiosInstance(config);
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
