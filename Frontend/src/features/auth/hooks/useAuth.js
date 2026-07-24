import {useContext,useEffect} from "react";
import { AuthContext } from "../auth.context.jsx";
import {register,login,logout,getMe} from "../services/auth.api.js";

export const useAuth = () => {
    const context = useContext(AuthContext);
    const {user,setUser,loading,setLoading} = context;
    
    const handleLogin = async (email,password) => {
        try{
            setLoading(true);
            const data = await login({email,password});
            setUser(data.user);
        } catch (error) {
            console.error("Login failed:", error);
        } finally {
            setLoading(false);
        }
    }

    const handleRegister = async (username,email,password) => {
        try {
            setLoading(true);
            const data = await register({username,email,password});
            setUser(data.user);
        } catch (error) {
            console.error("Registration failed:", error);
        } finally {
            setLoading(false);
        }
    }

    const handleLogout = async () => {
        try {
            setLoading(true);
            const data =await logout();
            setUser(null);
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setLoading(false);
        }
    }





  useEffect(() => {
    const getAndSetUser = async () => {
      try {
        const data = await getMe();

        if (data && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error(err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getAndSetUser();
  }, []);



   return {
    user,
    loading,
    handleLogin,
    handleRegister,
    handleLogout
   }
}