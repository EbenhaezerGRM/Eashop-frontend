import { useCallback } from "react";
import { apiRequest } from "./apiRequest";
import { useModal } from "../contexts/ModalContext";
import { MESSAGE, MODAL_TITLE, RESULT_STATUS } from "../../config";

interface ApiRequestParams {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  endpoint: string;
  payload?: any;
  showModal?: boolean;
  onLoading?: boolean;
}

export function useApi() {
  const { handleOpenModalAlert, handleStartLoading, handleStopLoading } =
    useModal();

  const request = useCallback(
    async ({
      method,
      endpoint,
      payload = {},
      showModal = true,
      onLoading = true,
    }: ApiRequestParams): Promise<any> => {
      if (onLoading) {
        handleStartLoading();
      }

      try {
        const response = await apiRequest({
          method,
          endpoint,
          payload,
        });

        if (response?.success === false) {
          if (showModal) {
            handleOpenModalAlert({
              title: MODAL_TITLE.INFORMATION,
              message: response?.message || MESSAGE.DEFAULT_ERROR,
            });
          }

          return null;
        }

        return response;
      } catch (error: any) {
        console.error("API Request Error:", error);

        const statusCode = error?.response?.status;
        const responseMessage = error?.response?.data?.message;

        let title = MODAL_TITLE.ERROR;
        let message = responseMessage || MESSAGE.DEFAULT_ERROR;

        if (statusCode === RESULT_STATUS.UNAUTHORIZED) {
          title = MODAL_TITLE.UNAUTHORIZED;
          message = responseMessage || MESSAGE.UNAUTHORIZED;
        } else if (statusCode === RESULT_STATUS.FORBIDDEN) {
          title = MODAL_TITLE.ACCESS_DENIED;
          message = responseMessage || MESSAGE.FORBIDDEN;
        } else if (statusCode === RESULT_STATUS.NOT_FOUND) {
          title = MODAL_TITLE.NOT_FOUND;
          message = responseMessage || MESSAGE.NOT_FOUND;
        } else if (statusCode >= RESULT_STATUS.SERVER_ERROR) {
          title = MODAL_TITLE.SERVER_ERROR;
          message = responseMessage || MESSAGE.DEFAULT_ERROR;
        } else if (!error?.response) {
          title = MODAL_TITLE.CONNECTION_ERROR;
          message = MESSAGE.CONNECTION_ERROR;
        }

        if (showModal) {
          handleOpenModalAlert({
            title,
            message,
          });
        }

        return null;
      } finally {
        if (onLoading) {
          handleStopLoading();
        }
      }
    },
    [handleOpenModalAlert, handleStartLoading, handleStopLoading],
  );

  return { request };
}
