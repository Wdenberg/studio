
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, onSnapshot, query, writeBatch, setDoc, getDoc, deleteDoc } from "firebase/firestore";
import { db, auth, storage } from '@/lib/firebase';
import type { Request, Driver, Vehicle } from '@/lib/data';
import { defaultVehicles } from '@/lib/data';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateEmail, updatePassword, deleteUser, initializeAuth, indexedDBLocalPersistence } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { initializeApp, deleteApp } from 'firebase/app';


interface DataContextType {
  requests: Request[];
  drivers: Driver[];
  vehicles: Vehicle[];
  addRequest: (request: Omit<Request, 'id' | 'protocolo' | 'dataHoraSolicitacao' | 'status' | 'assignedDriver' | 'cancellationReason'>) => Promise<string>;
  updateRequest: (id: string, updatedRequest: Partial<Request>) => void;
  deleteRequest: (id: string) => Promise<void>;
  addDriver: (driver: Omit<Driver, 'id'>, password: string, photoFile?: File) => Promise<void>;
  updateDriver: (id: string, updatedDriver: Partial<Driver>, newPassword?: string, photoFile?: File) => Promise<void>;
  deleteDriver: (id: string) => Promise<void>;
  addVehicle: (vehicle: Omit<Vehicle, 'id'>, photoFile?: File) => Promise<void>;
  updateVehicle: (id: string, updatedVehicle: Partial<Vehicle>, photoFile?: File) => Promise<void>;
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
    const initializeData = async () => {
        try {
            const unsubRequests = onSnapshot(collection(db, "requests"), (snapshot) => {
                const requestsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Request));
                setRequests(requestsData);
            });

            const unsubDrivers = onSnapshot(collection(db, "drivers"), (snapshot) => {
                const driversData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as Driver));
                setDrivers(driversData);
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

    initializeData();

  }, []);

  const addRequest = async (requestData: Omit<Request, 'id' | 'protocolo' | 'dataHoraSolicitacao' | 'status' | 'assignedDriver' | 'cancellationReason'>) => {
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
        cancellationReason: '',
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

  const addDriver = async (driver: Omit<Driver, 'id'>, password: string, photoFile?: File) => {
    if (!driver.email) throw new Error("Email é obrigatório para criar um motorista.");
    
    // Create a secondary app to create the user without logging them in
    const appName = `auth-worker-${Date.now()}`;
    const secondaryApp = initializeApp(auth.app.options, appName);
    const secondaryAuth = initializeAuth(secondaryApp, {
        persistence: indexedDBLocalPersistence
    });

    const batch = writeBatch(db);

    try {
        const userCredential = await createUserWithEmailAndPassword(secondaryAuth, driver.email, password);
        const authUser = userCredential.user;
        const driverDocRef = doc(db, "drivers", authUser.uid);
        
        let photoURL = '';
        if (photoFile) {
            const storageRef = ref(storage, `drivers/${authUser.uid}/${photoFile.name}`);
            const snapshot = await uploadBytes(storageRef, photoFile);
            photoURL = await getDownloadURL(snapshot.ref);
        }

        const newDriverData = { ...driver, photoURL: photoURL };
        batch.set(driverDocRef, newDriverData);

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
    } finally {
        await deleteApp(secondaryApp);
    }
  };

  const updateDriver = async (id: string, updatedDriverData: Partial<Driver>, newPassword?: string, photoFile?: File) => {
    const driverDocRef = doc(db, "drivers", id);
    const driverDoc = await getDoc(driverDocRef);
    if (!driverDoc.exists()) throw new Error("Motorista não encontrado.");
    
    const originalDriverData = { id: driverDoc.id, ...driverDoc.data()} as Driver;
    const batch = writeBatch(db);
    
    const fullUpdateData = { ...updatedDriverData };
    
    if (photoFile) {
        const storageRef = ref(storage, `drivers/${id}/${photoFile.name}`);
        const snapshot = await uploadBytes(storageRef, photoFile);
        fullUpdateData.photoURL = await getDownloadURL(snapshot.ref);

        if (originalDriverData.photoURL) {
            try {
                const oldPhotoRef = ref(storage, originalDriverData.photoURL);
                await deleteObject(oldPhotoRef);
            } catch (error: any) {
                if (error.code !== 'storage/object-not-found') {
                    console.warn("Could not delete old photo:", error);
                }
            }
        }
    }


    const oldVehicleId = originalDriverData.vehicleId;
    const newVehicleId = updatedDriverData.vehicleId;

    if (oldVehicleId !== newVehicleId) {
      if (newVehicleId === null || newVehicleId === undefined) {
        fullUpdateData.status = 'Disponível';
      }
      
      if (oldVehicleId) {
        const oldVehicleRef = doc(db, "vehicles", oldVehicleId);
        batch.update(oldVehicleRef, { driverId: null, status: 'Disponível' });
      }
      if (newVehicleId) {
        const newVehicleRef = doc(db, "vehicles", newVehicleId);
        batch.update(newVehicleRef, { driverId: id, status: 'Em Uso' });
        fullUpdateData.status = 'Disponível'; // Driver is available, just has a car now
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
    const driverDoc = await getDoc(driverDocRef);
    if (!driverDoc.exists()) return;
    const driverData = driverDoc.data() as Driver;

    // Delete photo from storage if it exists
    if (driverData.photoURL) {
      try {
        const photoRef = ref(storage, driverData.photoURL);
        await deleteObject(photoRef);
      } catch (error: any) {
        if (error.code !== 'storage/object-not-found') {
          console.error("Error deleting driver photo:", error);
        }
      }
    }
    
    await deleteDoc(driverDocRef);
    // In a real app, you would also call a cloud function to delete the auth user.
    // e.g., https.onCall(data => deleteAuthUser(data.uid))
  };

  const addVehicle = async (vehicle: Omit<Vehicle, 'id'>, photoFile?: File) => {
      const docRef = doc(collection(db, "vehicles"));
      let photoURL = '';
      if(photoFile) {
        const storageRef = ref(storage, `vehicles/${docRef.id}/${photoFile.name}`);
        const snapshot = await uploadBytes(storageRef, photoFile);
        photoURL = await getDownloadURL(snapshot.ref);
      }
      await setDoc(docRef, {...vehicle, photoURL});
  }

  const updateVehicle = async (id: string, updatedVehicleData: Partial<Vehicle>, photoFile?: File) => {
      const vehicleDocRef = doc(db, "vehicles", id);
      const fullUpdateData = { ...updatedVehicleData };

      if (photoFile) {
        const vehicleDoc = await getDoc(vehicleDocRef);
        const originalVehicleData = vehicleDoc.data() as Vehicle;

        const storageRef = ref(storage, `vehicles/${id}/${photoFile.name}`);
        const snapshot = await uploadBytes(storageRef, photoFile);
        fullUpdateData.photoURL = await getDownloadURL(snapshot.ref);

        if (originalVehicleData.photoURL) {
            try {
                const oldPhotoRef = ref(storage, originalVehicleData.photoURL);
                await deleteObject(oldPhotoRef);
            } catch (error: any) {
                if (error.code !== 'storage/object-not-found') {
                    console.warn("Could not delete old vehicle photo:", error);
                }
            }
        }
    }
      await updateDoc(vehicleDocRef, fullUpdateData);
  }

  const deleteVehicle = async (id: string) => {
      const vehicleDocRef = doc(db, "vehicles", id);
      const vehicleDoc = await getDoc(vehicleDocRef);
      if (!vehicleDoc.exists()) return;
      const vehicleData = vehicleDoc.data() as Vehicle;

      if (vehicleData.photoURL) {
          try {
              const photoRef = ref(storage, vehicleData.photoURL);
              await deleteObject(photoRef);
          } catch (error: any) {
              if (error.code !== 'storage/object-not-found') {
                  console.error("Error deleting vehicle photo:", error);
              }
          }
      }

      await deleteDoc(vehicleDocRef);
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
