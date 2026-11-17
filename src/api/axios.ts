import axios from "axios";
import { APPLICATION_HOST } from "../../config";

const axiosInstance = axios.create({
  baseURL: APPLICATION_HOST,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

export default axiosInstance;
