import React, { createContext, useState, useEffect, useContext } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
             try {
                 const res = await api.get('/users/me');
                 if (res.data) {
                     setUser(res.data);
                 }
             } catch (error) {
                 // Not authenticated, that's fine
                 console.log("Not authenticated via cookie");
             } finally {
                 setLoading(false);
             }
        };
        checkAuth();
    }, []);

    const login = async (email, password) => {
        try {
            await api.post('/auth/login', { email, password });
            // After successful login cookie set, fetch user details
            const res = await api.get('/users/me');
            setUser(res.data);
            return true;
        } catch (error) {
            console.error("Login failed", error);
            return false;
        }
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch(e) { 
            console.error(e); 
        }
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
