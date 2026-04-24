'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getMe } from '@/lib/api';
import { useRouter } from 'next/navigation';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
            setToken(storedToken);
            loadUser(storedToken);
        } else {
            setLoading(false);
        }
    }, []);

    const loadUser = async (authToken) => {
        try {
            const res = await getMe(authToken);
            setUser(res.data);
        } catch (err) {
            console.error('Failed to load user', err);
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const res = await loginUser({ email, password });
        localStorage.setItem('token', res.token);
        setToken(res.token);
        setUser(res.user);
        router.push('/');
        return res;
    };

    const register = async (name, email, password) => {
        const res = await registerUser({ name, email, password });
        localStorage.setItem('token', res.token);
        setToken(res.token);
        setUser(res.user);
        router.push('/');
        return res;
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        router.push('/login');
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
