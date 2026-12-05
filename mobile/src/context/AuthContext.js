import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/auth.service';
import { userService } from '../services/user.service';
import { setUnauthorizedHandler } from '../services/api';
import { saveTokens, getAccessToken, clearTokens } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));

    (async () => {
      const token = await getAccessToken();
      if (token) {
        try {
          setUser(await userService.me());
        } catch {
          await clearTokens();
        }
      }
      setLoading(false);
    })();

    return () => setUnauthorizedHandler(null);
  }, []);

  const login = async (email, password) => {
    const { user: loggedUser, accessToken, refreshToken } = await authService.login(email, password);
    await saveTokens(accessToken, refreshToken);
    setUser(loggedUser);
  };

  const register = async (formData) => {
    const { user: newUser, accessToken, refreshToken } = await authService.register(formData);
    await saveTokens(accessToken, refreshToken);
    setUser(newUser);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Aunque el servidor no responda, la sesión local debe cerrarse.
    }
    await clearTokens();
    setUser(null);
  };

  const refreshUser = async () => {
    const current = await userService.me();
    setUser(current);
    return current;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
