import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { storage } from '../services/storage';
import { cancelDueReminders } from '../services/notifications';
import {
  login as loginService,
  logout as logoutService,
} from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await storage.getItem('token');
        const savedUser = await storage.getItem('user');

        if (token && savedUser) {
          const parsedUser = JSON.parse(savedUser);
          if (['admin', 'librarian', 'reader'].includes(parsedUser.role)) {
            setUser(parsedUser);
          } else {
            await logoutService();
          }
        } else {
          await logoutService();
        }
      } catch (error) {
        await logoutService();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const signIn = async (email, password) => {
    const loggedInUser = await loginService(email, password);

    if (!['admin', 'librarian', 'reader'].includes(loggedInUser.role)) {
      await logoutService();
      throw new Error('Vai trò tài khoản không hợp lệ.');
    }

    setUser(loggedInUser);
    return loggedInUser;
  };

  const signOut = async () => {
    await cancelDueReminders();
    await logoutService();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider.');
  }
  return context;
};
