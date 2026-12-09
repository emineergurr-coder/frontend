import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return "Sunucuya ulaşılamadı.";
    const status = err.response.status;
    const url = err.config?.url || "";
    if (status === 401) {
      if (url.includes("/auth/login")) return "E-posta ya da şifre hatalı.";
      return "Giriş yapmalısınız.";
    }
    if (status === 403) return "Bu etkinlik size ait değil.";
    if (status === 404) return "Kayıt bulunamadı.";
    return err.response.data?.error?.message || err.response.data?.message || "Bir hata oluştu.";
  }
  return "Beklenmeyen bir hata oluştu.";
}

export default apiClient;