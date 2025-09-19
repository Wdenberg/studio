
"use client";

import { useMemo, useState } from "react";
import { useData } from "@/contexts/data-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car, Edit, PlusCircle, Trash2, User, Wrench, CheckCircle, Truck } from "lucide-react";
import type { Vehicle } from "@/lib/data";
import { Button } from "../ui/button";
import { AddVehicleModal } from "./add-vehicle-modal";
import { EditVehicleModal } from "./edit-vehicle-modal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

export function VehiclesList() {
  const { vehicles, drivers, deleteVehicle } = useData();
  const { toast } = useToast();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const vehicleStats = useMemo(() => {
    const total = vehicles.length;
    const available = vehicles.filter(v => v.status === 'Disponível').length;
    const inUse = vehicles.filter(v => v.status === 'Em Uso').length;
    const inMaintenance = vehicles.filter(v => v.status === 'Em Manutenção').length;
    return { total, available, inUse, inMaintenance };
  }, [vehicles]);


  const vehiclesWithDriver = useMemo(() => {
    return vehicles.map(vehicle => {
      const driver = drivers.find(d => d.id === vehicle.driverId);
      return { ...vehicle, driverName: driver?.name || 'N/A' };
    }).sort((a, b) => a.model.localeCompare(b.model));
  }, [vehicles, drivers]);


  const getStatusVariant = (status: Vehicle['status']) => {
    switch (status) {
      case 'Disponível':
        return 'default';
      case 'Em Uso':
        return 'secondary';
      case 'Em Manutenção':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    try {
      await deleteVehicle(vehicleId);
      toast({
        title: "Veículo Excluído",
        description: "O veículo foi removido do sistema.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir",
        description: error.message || "Não foi possível remover o veículo.",
      });
    }
  };


  return (
    <div className="space-y-6">
    {/* Stats Cards */}
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Carros Cadastrados</CardTitle>
                <Car className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{vehicleStats.total}</div>
                <p className="text-xs text-muted-foreground">Total de veículos na frota</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Veículos Disponíveis</CardTitle>
                <CheckCircle className="h-5 w-5 text-green-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{vehicleStats.available}</div>
                 <p className="text-xs text-muted-foreground">Prontos para novas demandas</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Veículos em Manutenção</CardTitle>
                <Wrench className="h-5 w-5 text-red-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{vehicleStats.inMaintenance}</div>
                <p className="text-xs text-muted-foreground">Temporariamente indisponíveis</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Veículos em Uso</CardTitle>
                <Truck className="h-5 w-5 text-yellow-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{vehicleStats.inUse}</div>
                <p className="text-xs text-muted-foreground">Atualmente em demandas</p>
            </CardContent>
        </Card>
    </div>

    <Card>
      <CardHeader className="flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <CardTitle className="flex items-center gap-2"><Car />Gerenciar Frota</CardTitle>
          <CardDescription>Adicione, edite e gerencie os veículos da frota.</CardDescription>
        </div>
         <Button onClick={() => setIsAddModalOpen(true)} className="w-full sm:w-auto">
            <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Veículo
        </Button>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {vehiclesWithDriver.map((vehicle) => (
          <Card key={vehicle.id} className="overflow-hidden flex flex-col">
            <div className="relative w-full h-48 bg-muted">
                 {vehicle.photoURL ? (
                    <Image 
                        src={vehicle.photoURL} 
                        alt={`Foto do ${vehicle.model}`} 
                        layout="fill" 
                        className="object-cover"
                    />
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <Car className="w-16 h-16 text-muted-foreground"/>
                    </div>
                )}
            </div>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{vehicle.model}</CardTitle>
                 <Badge variant={getStatusVariant(vehicle.status)}>{vehicle.status}</Badge>
              </div>
              <CardDescription>{vehicle.plate}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="w-4 h-4"/>
                    <span>{vehicle.driverName}</span>
                </div>
            </CardContent>
            <CardFooter className="bg-muted/50 p-3 flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditingVehicle(vehicle)}>
                    <Edit className="mr-2 h-4 w-4" /> Editar
                </Button>
                <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                    <Trash2 className="mr-2 h-4 w-4" /> Excluir
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta ação não pode ser desfeita. Isso excluirá permanentemente o veículo e sua foto.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDeleteVehicle(vehicle.id)}>
                        Confirmar Exclusão
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
                </AlertDialog>
            </CardFooter>
          </Card>
        ))}
      </CardContent>
    </Card>

    <AddVehicleModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
    />
    {editingVehicle && (
        <EditVehicleModal 
            isOpen={!!editingVehicle} 
            onClose={() => setEditingVehicle(null)} 
            vehicle={editingVehicle}
        />
    )}
    </div>
  );
}
