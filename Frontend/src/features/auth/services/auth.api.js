import axios from "axios";


const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  withCredentials: true,
  // Allow time for a cold Vercel function and the first Atlas connection.
  timeout: 45000,
});

export const googleLoginUrl = api.getUri({ url: '/api/auth/oauth/google' });
export const googleRecoveryUrl = api.getUri({ url: '/api/auth/oauth/google', params: { recover: 'password' } });

export async function recoveryOptions() {
  return (await api.get('/api/auth/password-recovery-options')).data;
}

export async function forgotPassword(email) {
  return (await api.post('/api/auth/forgot-password', { email })).data;
}

export async function resetPassword(token, password) {
  return (await api.post('/api/auth/reset-password', { token, password })).data;
}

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
