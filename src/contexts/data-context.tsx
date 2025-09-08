"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Request, Driver } from '@/lib/data';
import { defaultDrivers } from '@/lib/data';

interface DataContextType {
  requests: Request[];
  drivers: Driver[];
  addRequest: (request: Request) => void;
  updateRequest: (id: number, updatedRequest: Request) => void;
  addDriver: (driver: Driver) => void;
  updateDriver: (id: number, updatedDriver: Driver) => void;
  isDataReady: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isDataReady, setIsDataReady] = useState(false);

  useEffect(() => {
    try {
      const storedRequests = localStorage.getItem('getra-requests');
      if (storedRequests) {
        setRequests(JSON.parse(storedRequests));
      }

      const storedDrivers = localStorage.getItem('getra-drivers');
      if (storedDrivers) {
        setDrivers(JSON.parse(storedDrivers));
      } else {
        setDrivers(defaultDrivers);
        localStorage.setItem('getra-drivers', JSON.stringify(defaultDrivers));
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    } finally {
        setIsDataReady(true);
    }
  }, []);

  const updateLocalStorage = useCallback((key: string, data: any) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error(`Failed to update ${key} in localStorage`, error);
    }
  }, []);

  const addRequest = (request: Request) => {
    const newRequests = [...requests, request];
    setRequests(newRequests);
    updateLocalStorage('getra-requests', newRequests);
  };

  const updateRequest = (id: number, updatedRequest: Request) => {
    const newRequests = requests.map(r => r.id === id ? updatedRequest : r);
    setRequests(newRequests);
    updateLocalStorage('getra-requests', newRequests);
  };

  const addDriver = (driver: Driver) => {
    const newDrivers = [...drivers, driver];
    setDrivers(newDrivers);
    updateLocalStorage('getra-drivers', newDrivers);
  };

  const updateDriver = (id: number, updatedDriver: Driver) => {
    const newDrivers = drivers.map(d => d.id === id ? updatedDriver : d);
    setDrivers(newDrivers);
    updateLocalStorage('getra-drivers', newDrivers);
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
