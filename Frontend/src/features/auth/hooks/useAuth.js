import { useContext } from 'react';
import { AuthContext } from '../auth.context.jsx';
import { register, login, logout } from '../services/auth.api.js';

export const useAuth = () => {
  const { user, setUser, loading, setLoading } = useContext(AuthContext);

  async function handleLogin(email, password) {
    const data = await login({ email, password });
    setUser(data.user);
  }

  async function handleRegister(username, email, password) {
    const data = await register({ username, email, password });
    setUser(data.user);
  }

  async function handleLogout() {
    try {
      setLoading(true);
      await logout();
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setLoading(false);
    }
  }

  return { user, loading, handleLogin, handleRegister, handleLogout };
};
