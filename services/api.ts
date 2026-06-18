import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router } from "expo-router";

// Ajuste o IP conforme necessário
const api = axios.create({
  baseURL: "http://ifms.pro.br:2072/",
});

// ---------------- LOGOUT ---------------- //
export const logout = async () => {
  try {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("refresh_token");
    // Força a ida para o login
    router.replace("/");
  } catch (error) {
    console.log("Erro no logout:", error);
  }
};

// ---------------- REFRESH TOKEN ---------------- //
const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const refreshToken = await AsyncStorage.getItem("refresh_token");

    if (!refreshToken) {
      await logout();
      return null;
    }

    const res = await api.post("/auth/refresh", {
      refresh_token: refreshToken,
    });
    const newAccessToken = res.data.access_token;

    if (!newAccessToken) {
      throw new Error("Token não renovado");
    }

    await AsyncStorage.setItem("token", newAccessToken);
    api.defaults.headers.common["Authorization"] = `Bearer ${newAccessToken}`;
    return newAccessToken;
  } catch (err) {
    console.log("Sessão expirada:", err);
    await logout();
    return null;
  }
};

// ---------------- INTERCEPTADORES ---------------- //
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token && config.headers) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const newAccessToken = await refreshAccessToken();
      if (newAccessToken && originalRequest.headers) {
        originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      }
    }
    return Promise.reject(error);
  },
);

// ---------------- FUNÇÕES DA API ---------------- //

export const login = async (email: string, password: string) => {
  const response = await api.post("/auth/login", { email, password });
  await AsyncStorage.setItem("token", response.data.access_token);
  await AsyncStorage.setItem("refresh_token", response.data.refresh_token);
  api.defaults.headers.common["Authorization"] =
    `Bearer ${response.data.access_token}`;
  return response.data;
};

export const loginGoogle = async (idToken: string) => {
  const response = await api.post("/auth/google-login", { id_token: idToken });
  await AsyncStorage.setItem("token", response.data.access_token);
  await AsyncStorage.setItem("refresh_token", response.data.refresh_token);
  api.defaults.headers.common["Authorization"] =
    `Bearer ${response.data.access_token}`;
  return response.data;
};

export const loginEmailOnly = async (email: string) => {
  const response = await api.post("/auth/login-email-only", { email });
  await AsyncStorage.setItem("token", response.data.access_token);
  await AsyncStorage.setItem("refresh_token", response.data.refresh_token);
  api.defaults.headers.common["Authorization"] =
    `Bearer ${response.data.access_token}`;
  return response.data;
};

export const getMenu = async () => {
  const response = await api.get("/menu/");
  return response.data;
};

export const marcarPresenca = async (data: any) => {
  const response = await api.post("/marking", data);
  return response.data;
};

export const getHistory = async () => {
  const response = await api.get("/history_marking/");
  return response.data;
};

// AQUI ESTÁ ELA DE VOLTA!
export const markingToday = async () => {
  const response = await api.get("/marking/today");
  return response.data;
};

export default api;
