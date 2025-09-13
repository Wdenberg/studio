
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, onSnapshot, query } from "firebase/firestore";
import { db } from '@/lib/firebase';
import type { Request, Driver } from '@/lib/data';
import { defaultDrivers } from '@/lib/data';

interface DataContextType {
  requests: Request[];
  drivers: Driver[];
  addRequest: (request: Omit<Request, 'id' | 'protocolo' | 'dataHoraSolicitacao' | 'status' | 'assignedDriver'>) => Promise<string>;
  updateRequest: (id: string, updatedRequest: Partial<Request>) => void;
  addDriver: (driver: Omit<Driver, 'id'>) => void;
  updateDriver: (id: string, updatedDriver: Partial<Driver>) => void;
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
            // Setup Firestore listeners
            const requestsQuery = query(collection(db, "requests"));
            const driversQuery = query(collection(db, "drivers"));

            const unsubRequests = onSnapshot(requestsQuery, (snapshot) => {
                const requestsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Request));
                setRequests(requestsData);
            });

            const unsubDrivers = onSnapshot(driversQuery, async (snapshot) => {
                if (snapshot.empty) {
                    // Seed initial drivers if collection is empty
                    for (const driver of defaultDrivers) {
                        await addDoc(collection(db, "drivers"), driver);
                    }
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

  const addDriver = async (driver: Omit<Driver, 'id'>) => {
    await addDoc(collection(db, "drivers"), driver);
  };

  const updateDriver = async (id: string, updatedDriver: Partial<Driver>) => {
    const driverDoc = doc(db, "drivers", id);
    await updateDoc(driverDoc, updatedDriver);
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
