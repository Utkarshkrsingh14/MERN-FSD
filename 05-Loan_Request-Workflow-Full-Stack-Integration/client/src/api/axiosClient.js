import axios from "axios";

const axiosClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

let onUnauthorizedCallback = null;

export const setUnauthorizedHandler = (fn) => {
  onUnauthorizedCallback = fn;
};

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      error.friendlyMessage = "Cannot reach the server. Please try again.";
      return Promise.reject(error);
    }

    const status = error.response.status;
    const url = error.config?.url || "";

    if (
      status === 401 &&
      !url.includes("/auth/login") &&
      !url.includes("/auth/register") &&
      !url.includes("/auth/me")
    ) {
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback(
          error.response.data?.message || "Session expired, please login again"
        );
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;