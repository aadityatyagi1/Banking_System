import axios from "axios";


console.log("API:", import.meta.env.VITE_API_URL);

const api = axios.create({
    baseURL:import.meta.env.VITE_API_URL || "http://localhost:3000/api",
    withCredentials: true,
});

export const errMsg = (err) =>
  err?.response?.data?.message ||
  err?.response?.data?.error ||
  err?.message ||
  "Something went wrong";

export default api;