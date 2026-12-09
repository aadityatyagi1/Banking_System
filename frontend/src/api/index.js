import api from "./axios";

// auth
export const registerUser = (name, email, password) =>
  api.post("/auth/registration", { name, email, password });
export const loginUser = (email, password) =>
  api.post("/auth/userLogin", { email, password });
export const logoutUser = () => api.get("/auth/logout");
export const getMe = () => api.get("/auth/me");

// accounts
export const createAccount = () => api.post("/account/");
export const getUserAccounts = () => api.get("/account/getUserAccount");
export const getBalance = (accountId) => api.get(`/account/getBalance/${accountId}`);

// transactions
export const createTransfer = (payload) => api.post("/transaction/", payload);
export const systemFunding = (payload) =>
  api.post("/transaction/system/initialfunding", payload);




// transaction history
export const getHistory = (accountId) => api.get(`/account/history/${accountId}`);