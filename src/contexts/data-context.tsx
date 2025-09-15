
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, onSnapshot, query, writeBatch, setDoc, getDoc, deleteDoc } from "firebase/firestore";
import { db, auth } from '@/lib/firebase';
import type { Request, Driver, Vehicle } from '@/lib/data';
import { defaultDrivers, defaultVehicles } from '@/lib/data';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateEmail, updatePassword, deleteUser } from 'firebase/auth';

interface DataContextType {
  requests: Request[];
  drivers: Driver[];
  vehicles: Vehicle[];
  addRequest: (request: Omit<Request, 'id' | 'protocolo' | 'dataHoraSolicitacao' | 'status' | 'assignedDriver'>) => Promise<string>;
  updateRequest: (id: string, updatedRequest: Partial<Request>) => void;
  deleteRequest: (id: string) => Promise<void>;
  addDriver: (driver: Omit<Driver, 'id'>, password: string) => Promise<void>;
  updateDriver: (id: string, updatedDriver: Partial<Driver>, newPassword?: string) => Promise<void>;
  deleteDriver: (id: string) => Promise<void>;
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => Promise<void>;
  updateVehicle: (id: string, updatedVehicle: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
  isDataReady: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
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
                } else {
                    const driversData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Driver));
                    setDrivers(driversData);
                }
            });

            const vehiclesQuery = query(collection(db, "vehicles"));
            const unsubVehicles = onSnapshot(vehiclesQuery, async (snapshot) => {
                 if (snapshot.empty) {
                    console.log("No vehicles found, seeding default vehicles...");
                    const batch = writeBatch(db);
                    const seededVehicles: Vehicle[] = [];
                    for(const vehicle of defaultVehicles) {
                         const vehicleDocRef = doc(collection(db, "vehicles"));
                         batch.set(vehicleDocRef, vehicle);
                         seededVehicles.push({ id: vehicleDocRef.id, ...vehicle });
                    }
                    await batch.commit();
                    setVehicles(seededVehicles);
                } else {
                    const vehiclesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Vehicle));
                    setVehicles(vehiclesData);
                }
            });
            
            setIsDataReady(true);
            return () => {
                unsubRequests();
                unsubDrivers();
                unsubVehicles();
            };
        } catch (error) {
            console.error("Failed to fetch initial data from Firestore:", error);
            setIsDataReady(true); // Still set to ready to allow app to render
        }
    };

    const seedDefaultUsers = async () => {
        const driversSnapshot = await getDocs(collection(db, "drivers"));
        if (driversSnapshot.empty) {
            console.log("Seeding default drivers and auth users...");
            for (const driver of defaultDrivers) {
                const { password, email, ...driverData } = driver;
                if (email && password) {
                    try {
                        let userCredential = await createUserWithEmailAndPassword(auth, email, password)
                            .catch(err => {
                                if (err.code === 'auth/email-already-in-use') return null; // Ignore if user exists
                                throw err;
                            });

                        if (userCredential) {
                            const authUser = userCredential.user;
                            const driverDocRef = doc(db, "drivers", authUser.uid);
                            await setDoc(driverDocRef, { email, ...driverData });
                        }
                    } catch (error) {
                        console.error(`Failed to create auth user for ${email}:`, error);
                    }
                }
            }
        }
    };

    fetchInitialData();
    seedDefaultUsers();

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
    
    await addDoc(collection(db, "requests"), newRequest);
    return protocol;
  };

  const updateRequest = async (id: string, updatedRequest: Partial<Request>) => {
    const requestDoc = doc(db, "requests", id);
    await updateDoc(requestDoc, updatedRequest);
  };
  
  const deleteRequest = async (id: string) => {
      const requestDoc = doc(db, "requests", id);
      await deleteDoc(requestDoc);
  }

  const addDriver = async (driver: Omit<Driver, 'id' | 'password'>, password: string) => {
    if (!driver.email) throw new Error("Email é obrigatório para criar um motorista.");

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
    await updateDoc(driverDocRef, updatedDriverData);

    // Note: Updating email/password client-side requires re-authentication and is complex.
    // This is simplified for the prototype. In production, use a backend function.
    const driverDoc = await getDoc(driverDocRef);
    const driverData = driverDoc.data() as Driver;

    if (newPassword && auth.currentUser && auth.currentUser.uid === id) {
       try {
        await updatePassword(auth.currentUser, newPassword);
       } catch (error) {
         console.error("Password update failed. User may need to re-authenticate.", error);
         throw new Error("Falha ao atualizar a senha. Pode ser necessário um login recente.");
       }
    }
     if (updatedDriverData.email && driverData.email && updatedDriverData.email !== driverData.email && auth.currentUser && auth.currentUser.uid === id) {
       try {
        await updateEmail(auth.currentUser, updatedDriverData.email);
       } catch (error) {
         console.error("Email update failed. User may need to re-authenticate.", error);
         throw new Error("Falha ao atualizar o e-mail. Pode ser necessário um login recente.");
       }
    }
  };

  const deleteDriver = async (id: string) => {
    const driverDocRef = doc(db, "drivers", id);
    // Note: Deleting a Firebase Auth user is a privileged operation
    // and should be handled by a backend function for security.
    // We are deleting only the Firestore record here.
    await deleteDoc(driverDocRef);
    // In a real app, you would also call a cloud function to delete the auth user.
    // e.g., https.onCall(data => deleteAuthUser(data.uid))
  };

  const addVehicle = async (vehicle: Omit<Vehicle, 'id'>) => {
      await addDoc(collection(db, "vehicles"), vehicle);
  }

  const updateVehicle = async (id: string, updatedVehicle: Partial<Vehicle>) => {
      const vehicleDoc = doc(db, "vehicles", id);
      await updateDoc(vehicleDoc, updatedVehicle);
  }

  const deleteVehicle = async (id: string) => {
      const vehicleDoc = doc(db, "vehicles", id);
      await deleteDoc(vehicleDoc);
  }

  const value = { requests, drivers, vehicles, addRequest, updateRequest, deleteRequest, addDriver, updateDriver, deleteDriver, addVehicle, updateVehicle, deleteVehicle, isDataReady };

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
