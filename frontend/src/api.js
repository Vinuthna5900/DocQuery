import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080" });

export const getToken = () => localStorage.getItem("token");
export const getUser = () => {
  try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
};
export const saveSession = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};
export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

api.interceptors.request.use((cfg) => {
  const t = getToken();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

// Spring Security answers an invalid or expired token with 401, or with an empty 403.
api.interceptors.response.use(
  (r) => r,
  (err) => {
    const res = err.response;
    const empty403 = res?.status === 403 && !res.data?.message;
    const isAuthCall = err.config?.url?.startsWith("/api/auth/login");
    if (getToken() && !isAuthCall && (res?.status === 401 || empty403)) {
      clearSession();
      window.location.href = "/login?expired=1";
    }
    return Promise.reject(err);
  }
);

export const errorMessage = (err) => {
  if (!err.response) return "Can't reach the server. Check that the backend is running on port 8080.";
  const d = err.response.data;
  if (d?.message) return d.message === "Server error" && d.detail ? `Server error: ${d.detail}` : d.message;
  return "Something went wrong. Try again.";
};

export default api;
