
"use client";

import { useMemo, useState } from "react";
import { useData } from "@/contexts/data-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car, Circle, Edit, PlusCircle, Trash2 } from "lucide-react";
import type { Vehicle, Driver } from "@/lib/data";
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

export function VehiclesList() {
  const { vehicles, drivers, deleteVehicle } = useData();
  const { toast } = useToast();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const vehiclesWithDriver = useMemo(() => {
    return vehicles.map(vehicle => {
      const driver = drivers.find(d => d.id === vehicle.driverId);
      return { ...vehicle, driverName: driver?.name || 'N/A' };
    });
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
  
  const getStatusColorClass = (status: Vehicle['status']) => {
    switch (status) {
      case 'Disponível':
        return 'text-green-500';
      case 'Em Uso':
        return 'text-blue-500';
      case 'Em Manutenção':
        return 'text-red-500';
      default:
        return 'text-gray-500';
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
    <>
    <Card>
      <CardHeader className="flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <CardTitle className="flex items-center gap-2"><Car />Gerenciar Veículos</CardTitle>
          <CardDescription>Adicione, edite e gerencie o status dos veículos da frota.</CardDescription>
        </div>
         <Button onClick={() => setIsAddModalOpen(true)} className="w-full sm:w-auto">
            <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Veículo
        </Button>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vehiclesWithDriver.map((vehicle) => (
          <Card key={vehicle.id}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <h3 className="font-semibold">{vehicle.model}</h3>
              <Badge variant={getStatusVariant(vehicle.status)}>{vehicle.status}</Badge>
            </CardHeader>
            <CardContent>
                <div className="text-sm text-muted-foreground space-y-1">
                    <p><strong>Placa:</strong> {vehicle.plate}</p>
                    <p><strong>Motorista:</strong> {vehicle.driverName}</p>
                </div>
                 <div className="mt-4 pt-4 border-t flex items-center justify-between">
                    <div className="flex items-center text-xs text-muted-foreground">
                        <Circle className={`mr-2 h-3 w-3 fill-current ${getStatusColorClass(vehicle.status)}`} />
                        Status atual
                    </div>
                    <div className="flex gap-2">
                         <Button variant="outline" size="sm" onClick={() => setEditingVehicle(vehicle)}>
                            <Edit className="h-4 w-4" />
                         </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Esta ação não pode ser desfeita. Isso excluirá permanentemente o veículo do sistema.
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
                    </div>
                </div>
            </CardContent>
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
    </>
  );
}
