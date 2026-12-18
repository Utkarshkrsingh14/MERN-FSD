
import axiosClient from "./axiosClient";

export const registerUser = (userData) =>
  axiosClient.post("/auth/register", userData);

export const loginUser = (credentials) =>
  axiosClient.post("/auth/login", credentials);

export const getProfile = (config = {}) =>
  axiosClient.get("/auth/me", config);

export const logoutUser = () =>
  axiosClient.post("/auth/logout");

