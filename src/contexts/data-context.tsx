
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, onSnapshot, query, writeBatch, setDoc, getDoc, deleteDoc } from "firebase/firestore";
import { db, auth } from '@/lib/firebase';
import type { Request, Driver } from '@/lib/data';
import { defaultDrivers } from '@/lib/data';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateEmail, updatePassword, deleteUser } from 'firebase/auth';

interface DataContextType {
  requests: Request[];
  drivers: Driver[];
  addRequest: (request: Omit<Request, 'id' | 'protocolo' | 'dataHoraSolicitacao' | 'status' | 'assignedDriver'>) => Promise<string>;
  updateRequest: (id: string, updatedRequest: Partial<Request>) => void;
  addDriver: (driver: Omit<Driver, 'id'>, password: string) => Promise<void>;
  updateDriver: (id: string, updatedDriver: Partial<Driver>, newPassword?: string) => void;
  isDataReady: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isDataReady, setIsDataReady] = useState(false);

  useEffect(() => {
    const fetchInitialData = async () => {
        try {
            const requestsQuery = query(collection(db, "requests"));
            const unsubRequests = onSnapshot(requestsQuery, (snapshot) => {
                const requestsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Request));
                setRequests(requestsData);
            });

            const driversQuery = query(collection(db, "drivers"));
            const unsubDrivers = onSnapshot(driversQuery, async (snapshot) => {
                if (snapshot.empty) {
                    console.log("No drivers found, seeding default drivers...");
                    const batch = writeBatch(db);
                    const seededDrivers: Driver[] = [];
                    for (const driver of defaultDrivers) {
                        const { password, ...driverData } = driver;
                        
                        let authUser;
                        if (driver.email && password) {
                            try {
                                const userCredential = await createUserWithEmailAndPassword(auth, driver.email, password);
                                authUser = userCredential.user;
                                const driverDocRef = doc(db, "drivers", authUser.uid);
                                const newDriver: Omit<Driver, 'id' | 'password'> = driverData;
                                batch.set(driverDocRef, newDriver);
                                seededDrivers.push({ id: authUser.uid, ...newDriver });

                            } catch (error: any) {
                                if (error.code !== 'auth/email-already-in-use') {
                                    console.error(`Failed to create auth user for ${driver.email}:`, error);
                                } else {
                                     console.log(`User ${driver.email} already exists. Skipping auth creation.`);
                                     // If user exists, find their UID to use as doc ID
                                     // This part is complex and might require admin privileges or a backend function
                                }
                            }
                        }
                    }
                    await batch.commit();
                    setDrivers(seededDrivers);
                } else {
                    const driversData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Driver));
                    setDrivers(driversData);
                }
            });
            
            setIsDataReady(true);
            return () => {
                unsubRequests();
                unsubDrivers();
            };
        } catch (error) {
            console.error("Failed to fetch initial data from Firestore:", error);
            setIsDataReady(true); // Still set to ready to allow app to render
        }
    };

    fetchInitialData();
  }, []);

  const addRequest = async (requestData: Omit<Request, 'id' | 'protocolo' | 'dataHoraSolicitacao' | 'status' | 'assignedDriver'>) => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const randomNumber = Math.floor(Math.random() * 90000) + 10000;
    const protocol = `${randomNumber}/${month}${year}`;

    const newRequest = {
        ...requestData,
        protocolo: protocol,
        dataHoraSolicitacao: now.toISOString(),
        status: 'Em Aberto' as const,
        assignedDriver: null,
    };
    
    const docRef = await addDoc(collection(db, "requests"), newRequest);
    return protocol;
  };

  const updateRequest = async (id: string, updatedRequest: Partial<Request>) => {
    const requestDoc = doc(db, "requests", id);
    await updateDoc(requestDoc, updatedRequest);
  };

  const addDriver = async (driver: Omit<Driver, 'id' | 'password'>, password: string) => {
    if (!driver.email) throw new Error("Email is required to create a driver.");

    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error("Admin not authenticated.");

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, driver.email, password);
        const authUser = userCredential.user;
        const driverDocRef = doc(db, "drivers", authUser.uid);
        await setDoc(driverDocRef, driver);
    } catch (error: any) {
         if (error.code === 'auth/email-already-in-use') {
            throw new Error("Este e-mail já está em uso por outro motorista.");
        }
        console.error("Error creating driver:", error);
        throw new Error("Falha ao criar o usuário de autenticação.");
    }
  };

  const updateDriver = async (id: string, updatedDriverData: Partial<Driver>, newPassword?: string) => {
    const driverDocRef = doc(db, "drivers", id);
    const driverDoc = await getDoc(driverDocRef);

    if (!driverDoc.exists()) {
        throw new Error("Driver not found");
    }

    const originalDriverData = driverDoc.data() as Driver;

    // To update sensitive auth info, the user must be re-authenticated.
    // This is a security measure from Firebase.
    // The most secure way is with a backend function, but for client-side:
    const currentUser = auth.currentUser;
    if (!currentUser) {
        throw new Error("Authentication error. Please log in again.");
    }
    
    // Check if email is being updated
    if (updatedDriverData.email && updatedDriverData.email !== originalDriverData.email) {
        try {
            await updateEmail(currentUser, updatedDriverData.email);
        } catch (error) {
            console.error("Error updating email:", error);
            throw new Error("Could not update email. It might require a recent login. Please try logging out and in again.");
        }
    }
    
    // Check if password is being updated
    if (newPassword) {
        try {
            await updatePassword(currentUser, newPassword);
        } catch (error) {
            console.error("Error updating password:", error);
            throw new Error("Could not update password. It might require a recent login.");
        }
    }

    // Finally, update the Firestore document
    await updateDoc(driverDocRef, updatedDriverData);
  };

  const value = { requests, drivers, addRequest, updateRequest, addDriver, updateDriver, isDataReady };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
