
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

const createUserOnce = async (email: string, password: string) => {
    try {
        // This is a simplified check. A more robust solution would involve a backend.
        // We try to create the user, and if they already exist, we just catch the error and ignore it.
        await createUserWithEmailAndPassword(auth, email, password);
        console.log(`Successfully created auth user: ${email}`);
    } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') {
            // User already exists, which is fine for this setup function.
            console.log(`Auth user ${email} already exists.`);
        } else {
            // For other errors, we should log them.
            console.error(`Error during initial user creation for ${email}:`, error);
        }
    }
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isDataReady, setIsDataReady] = useState(false);

  useEffect(() => {
    const initializeDataAndUsers = async () => {
        try {
            // Ensure admin user exists in Auth. This is safe to run multiple times.
            await createUserOnce("admin@getra.pe.gov.br", "admin123");

            // Setup Firestore listeners
            const unsubRequests = onSnapshot(collection(db, "requests"), (snapshot) => {
                const requestsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Request));
                setRequests(requestsData);
            });

            const unsubDrivers = onSnapshot(collection(db, "drivers"), async (snapshot) => {
                const driversData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Driver));
                setDrivers(driversData);

                if (snapshot.empty) {
                     console.log("No drivers found, seeding default drivers...");
                    for (const driver of defaultDrivers) {
                        const { password, email, ...driverData } = driver;
                         if (email && password) {
                            try {
                                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                                const authUser = userCredential.user;
                                const driverDocRef = doc(db, "drivers", authUser.uid);
                                await setDoc(driverDocRef, { email, ...driverData });
                            } catch (error: any) {
                                if (error.code !== 'auth/email-already-in-use') {
                                    console.error(`Failed to create default driver ${email}:`, error);
                                }
                            }
                        }
                    }
                }
            });

            const unsubVehicles = onSnapshot(collection(db, "vehicles"), async (snapshot) => {
                 if (snapshot.empty) {
                    console.log("No vehicles found, seeding default vehicles...");
                    const batch = writeBatch(db);
                    for(const vehicle of defaultVehicles) {
                         const vehicleDocRef = doc(collection(db, "vehicles"));
                         batch.set(vehicleDocRef, vehicle);
                    }
                    await batch.commit();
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
            console.error("Failed to initialize data from Firestore:", error);
            setIsDataReady(true);
        }
    };

    initializeDataAndUsers();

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

  const addDriver = async (driver: Omit<Driver, 'id'>, password: string) => {
    if (!driver.email) throw new Error("Email é obrigatório para criar um motorista.");

    const batch = writeBatch(db);

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, driver.email, password);
        const authUser = userCredential.user;
        const driverDocRef = doc(db, "drivers", authUser.uid);
        
        batch.set(driverDocRef, driver);

        if (driver.vehicleId) {
            const vehicleDocRef = doc(db, "vehicles", driver.vehicleId);
            batch.update(vehicleDocRef, { status: "Em Uso", driverId: authUser.uid });
        }
        
        await batch.commit();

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
    if (!driverDoc.exists()) throw new Error("Motorista não encontrado.");
    
    const originalDriverData = driverDoc.data() as Driver;
    const batch = writeBatch(db);

    const fullUpdateData = { ...updatedDriverData };

    const oldVehicleId = originalDriverData.vehicleId;
    const newVehicleId = updatedDriverData.vehicleId;

    if (oldVehicleId !== newVehicleId) {
      // If vehicle is being removed, set driver status to available
      if (newVehicleId === null || newVehicleId === undefined) {
        fullUpdateData.status = 'Disponível';
      }
      
      // Unassign old vehicle
      if (oldVehicleId) {
        const oldVehicleRef = doc(db, "vehicles", oldVehicleId);
        batch.update(oldVehicleRef, { driverId: null, status: 'Disponível' });
      }
      // Assign new vehicle
      if (newVehicleId) {
        const newVehicleRef = doc(db, "vehicles", newVehicleId);
        batch.update(newVehicleRef, { driverId: id, status: 'Em Uso' });
      }
    }

    batch.update(driverDocRef, fullUpdateData);
    
    await batch.commit();


    // This is a complex operation on the client and is NOT recommended for production.
    // It requires re-authentication. A backend function is the correct approach.
    const currentUser = auth.currentUser;
    if (currentUser && currentUser.uid === id) {
        if (newPassword) {
           try {
            await updatePassword(currentUser, newPassword);
           } catch (error) {
             console.error("Password update failed. User may need to re-authenticate.", error);
             throw new Error("Falha ao atualizar a senha. Pode ser necessário um login recente.");
           }
        }
        if (updatedDriverData.email && originalDriverData.email && updatedDriverData.email !== originalDriverData.email) {
           try {
            await updateEmail(currentUser, updatedDriverData.email);
           } catch (error) {
             console.error("Email update failed. User may need to re-authenticate.", error);
             throw new Error("Falha ao atualizar o e-mail. Pode ser necessário um login recente.");
           }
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
