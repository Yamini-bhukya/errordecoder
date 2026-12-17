import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

const TOKEN_KEY = "errorDecoderToken";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = error.config?.url?.startsWith("/auth");

    if (error.response?.status === 401 && !isAuthRequest) {
      clearToken();
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export const authApi = {
  signup: async (details) => (await api.post("/auth/signup", details)).data,

  login: async (details) => {
    const result = (await api.post("/auth/login", details)).data;
    saveToken(result.token);
    return result;
  },
};

export const errorsApi = {
  explain: async (details) => (await api.post("/errors/explain", details)).data,
};

export const entriesApi = {
  list: async (filters = {}) => (await api.get("/entries", { params: filters })).data,

  create: async (entry) => (await api.post("/entries", entry)).data,

  update: async (id, changes) => (await api.put(`/entries/${id}`, changes)).data,

  remove: async (id) => (await api.delete(`/entries/${id}`)).data,
};