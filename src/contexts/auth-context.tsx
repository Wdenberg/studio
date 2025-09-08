
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useData } from '@/contexts/data-context';
import type { AdminUser, DriverUser } from '@/lib/user';
import type { Driver } from '@/lib/data';

type User = AdminUser | DriverUser;

interface AuthContextType {
  user: User | null;
  loginAdmin: (email: string, password: string) => boolean;
  loginDriver: (loginId: string, password: string) => boolean;
  logout: () => void;
  refreshAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL = "admin@getra.pe.gov.br";
const ADMIN_PASS = "admin123";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const { drivers } = useData();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('getra-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to load user from localStorage", error);
      setUser(null);
    }
  }, []);

  const updateLocalStorageAndState = useCallback((userData: User | null) => {
    setUser(userData);
    if (userData) {
        localStorage.setItem('getra-user', JSON.stringify(userData));
    } else {
        localStorage.removeItem('getra-user');
    }
  }, []);


  const loginAdmin = (email: string, password: string): boolean => {
    if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
      const adminUser: AdminUser = { type: 'admin', data: { email } };
      updateLocalStorageAndState(adminUser);
      return true;
    }
    return false;
  };

  const loginDriver = (loginId: string, password: string): boolean => {
    const driver = drivers.find(
      (d: Driver) => (d.matricula === loginId || d.phone === loginId) && d.password === password
    );
    if (driver) {
      const driverUser: DriverUser = { type: 'driver', data: driver };
      updateLocalStorageAndState(driverUser);
      return true;
    }
    return false;
  };

  const logout = () => {
    updateLocalStorageAndState(null);
  };
  
  const refreshAuth = useCallback(() => {
    if (user?.type === 'driver') {
      const latestDriverData = drivers.find(d => d.id === user.data.id);
      if (latestDriverData) {
        const updatedUser: DriverUser = { ...user, data: latestDriverData };
        updateLocalStorageAndState(updatedUser);
      }
    }
  }, [user, drivers, updateLocalStorageAndState]);


  const value = { user, loginAdmin, loginDriver, logout, refreshAuth };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
