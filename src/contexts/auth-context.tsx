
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
  const { drivers } = useData();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in, see docs for a list of available properties
        // https://firebase.google.com/docs/reference/js/firebase.User
        if (firebaseUser.email === ADMIN_EMAIL) {
            setUser({ type: 'admin', data: { email: firebaseUser.email } });
        } else {
            const driverDoc = await getDoc(doc(db, "drivers", firebaseUser.uid));
            if (driverDoc.exists()) {
                setUser({ type: 'driver', data: { id: driverDoc.id, ...driverDoc.data() } as Driver });
            }
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginAdmin = async (email: string, password: string): Promise<boolean> => {
    if (email !== ADMIN_EMAIL) return false;
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setUser({ type: 'admin', data: { email } });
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
      await signInWithEmailAndPassword(auth, driver.email, password);
      setUser({ type: 'driver', data: driver });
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
    const firebaseUser = auth.currentUser;
    if (firebaseUser && user?.type === 'driver') {
      const driverDoc = await getDoc(doc(db, "drivers", firebaseUser.uid));
      if (driverDoc.exists()) {
        setUser({ type: 'driver', data: { id: driverDoc.id, ...driverDoc.data() } as Driver });
      }
    }
  }, [user]);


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
