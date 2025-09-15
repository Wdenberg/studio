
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
    setLoading(true);
    if (firebaseUser) {
      if (firebaseUser.email === ADMIN_EMAIL) {
        setUser({ type: 'admin', data: { email: firebaseUser.email } });
      } else {
        const driverDocRef = doc(db, "drivers", firebaseUser.uid);
        const driverSnap = await getDoc(driverDocRef);

        if (driverSnap.exists()) {
          const driverData = driverSnap.data() as Omit<Driver, 'id'>;
          setUser({ type: 'driver', data: { id: driverSnap.id, ...driverData } });
        } else {
          const driverByEmail = drivers.find(d => d.email === firebaseUser.email);
          if (driverByEmail) {
            setUser({ type: 'driver', data: driverByEmail });
          } else {
            console.warn("Driver data not found for authenticated user.");
            setUser(null);
          }
        }
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  }, [drivers]);


  useEffect(() => {
    if (!isDataReady) return; 

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      await updateUserFromFirebase(firebaseUser);
    });

    return () => unsubscribe();
  }, [isDataReady, updateUserFromFirebase]);

  const loginAdmin = async (email: string, password: string): Promise<boolean> => {
    if (email !== ADMIN_EMAIL) return false;
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged will handle setting the user
      return true;
    } catch (error) {
      console.error("Admin login failed:", error);
      return false;
    }
  };

  const loginDriver = async (loginId: string, password: string): Promise<boolean> => {
     if (!isDataReady) return false;
     const driver = drivers.find(d => d.matricula === loginId || d.email === loginId);
     if (!driver || !driver.email) return false;

    try {
      await signInWithEmailAndPassword(auth, driver.email, password);
      // onAuthStateChanged will handle setting the user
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
    if (!isDataReady || !auth.currentUser) return;
    const firebaseUser = auth.currentUser;

    const driverDocRef = doc(db, "drivers", firebaseUser.uid);
    const driverSnap = await getDoc(driverDocRef);
    if(driverSnap.exists()){
      const driverData = driverSnap.data() as Omit<Driver, 'id'>;
      setUser({ type: 'driver', data: { id: driverSnap.id, ...driverData } });
    }

  }, [isDataReady]);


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
