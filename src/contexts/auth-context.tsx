
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, User as FirebaseUser } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from '@/lib/firebase';

import { useData } from '@/contexts/data-context';
import type { AdminUser, DriverUser } from '@/lib/user';
import type { Driver } from '@/lib/data';

type User = AdminUser | DriverUser;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  loginAdmin: (email: string, password: string) => Promise<boolean>;
  loginDriver: (loginId: string, password: string) => Promise<boolean>;
  logout: () => void;
  refreshAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL = "admin@getra.pe.gov.br";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { drivers, isDataReady } = useData();

  const updateUserFromFirebase = useCallback(async (firebaseUser: FirebaseUser | null) => {
    if (firebaseUser) {
      if (firebaseUser.email === ADMIN_EMAIL) {
        setUser({ type: 'admin', data: { email: firebaseUser.email } });
      } else {
        const driver = drivers.find(d => d.email === firebaseUser.email);
        if (driver) {
          setUser({ type: 'driver', data: driver });
        } else {
          // This might happen if drivers data is not yet loaded
          console.warn("Driver data not found for authenticated user.");
        }
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  }, [drivers]);


  useEffect(() => {
    if (!isDataReady) return; // Wait for data to be ready

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      await updateUserFromFirebase(firebaseUser);
    });

    return () => unsubscribe();
  }, [isDataReady, updateUserFromFirebase]);

  const loginAdmin = async (email: string, password: string): Promise<boolean> => {
    if (email !== ADMIN_EMAIL) return false;
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await updateUserFromFirebase(userCredential.user);
      return true;
    } catch (error) {
      console.error("Admin login failed:", error);
      return false;
    }
  };

  const loginDriver = async (loginId: string, password: string): Promise<boolean> => {
     const driver = drivers.find(d => d.matricula === loginId || d.email === loginId);
     if (!driver || !driver.email) return false;

    try {
      const userCredential = await signInWithEmailAndPassword(auth, driver.email, password);
      await updateUserFromFirebase(userCredential.user);
      return true;
    } catch (error) {
      console.error("Driver login failed:", error);
      return false;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };
  
  const refreshAuth = useCallback(async () => {
    if (!isDataReady) return;
    const firebaseUser = auth.currentUser;
    await updateUserFromFirebase(firebaseUser);
  }, [isDataReady, updateUserFromFirebase]);


  const value = { user, loading, loginAdmin, loginDriver, logout, refreshAuth };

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
