import axios from "axios";


const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "" : "https://genai-resume-analyzer-nnv2.onrender.com"),
  withCredentials: true,
  timeout: 3000,
});

export const googleLoginUrl = api.getUri({ url: '/api/auth/oauth/google' });

export async function register({ username, email, password }) {
  const response = await api.post("/api/auth/register", { username, email, password });
  return response.data;
}

export async function login({ email, password }) {
  const response = await api.post("/api/auth/login", { email, password });
  return response.data;
}

export async function logout() {
    try {
        const response = await api.post("/api/auth/logout");
        return response.data;
    } catch (err) {
        console.log(err);
    }
}

export async function getMe() {
    try {
        const response = await api.get("/api/auth/get-me");
        return response.data;
    } catch (err) {
        console.log(err);
        return null;
    }
}
