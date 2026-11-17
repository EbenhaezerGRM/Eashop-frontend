import axiosInstance from "./axios";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface ApiRequestParams {
  method: HttpMethod;
  endpoint: string;
  payload?: any;
}

export const apiRequest = async ({
  method,
  endpoint,
  payload = {},
}: ApiRequestParams): Promise<any> => {
  const response = await axiosInstance.request({
    method,
    url: endpoint,
    data: payload,
  });

  return response.data;
};
