
"use client";

import { useState, useMemo } from "react";
import { useData } from "@/contexts/data-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Users, ChevronDown, Edit, Search, Trash2 } from "lucide-react";
import type { Driver } from "@/lib/data";
import { AddDriverModal } from "./add-driver-modal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { EditDriverModal } from "./edit-driver-modal";
import { Input } from "../ui/input";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

export function DriversList() {
  const { drivers, vehicles, updateDriver, deleteDriver } = useData();
  const { toast } = useToast();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [nameFilter, setNameFilter] = useState('');

  const filteredDrivers = useMemo(() => {
    if (!nameFilter) return drivers;
    return drivers.filter(d => 
      d.name.toLowerCase().includes(nameFilter.toLowerCase())
    );
  }, [drivers, nameFilter]);

  const getStatusVariant = (status: Driver['status']): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'Disponível': return 'default';
      case 'Em Demanda': return 'secondary';
      case 'Férias': return 'outline';
      case 'Folga': return 'outline';
      default: return 'destructive';
    }
  };

  const handleStatusChange = (driver: Driver, newStatus: Driver['status']) => {
    if (driver.status !== newStatus) {
      updateDriver(driver.id, { ...driver, status: newStatus });
    }
  };

  const handleDeleteDriver = async (driverId: string) => {
    try {
      await deleteDriver(driverId);
      toast({
        title: "Motorista Excluído",
        description: "O motorista foi removido do sistema.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir",
        description: error.message || "Não foi possível remover o motorista.",
      });
    }
  };
  
  const availableStatuses: Driver['status'][] = ['Disponível', 'Férias', 'Folga'];

  const getVehicleInfo = (vehicleId?: string | null) => {
    if (!vehicleId) return 'N/A';
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.model} (${vehicle.plate})` : 'Veículo não encontrado';
  };


  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
                <CardTitle className="flex items-center gap-2"><Users />Gerenciar Motoristas</CardTitle>
                <CardDescription>Adicione, edite e gerencie o status dos motoristas.</CardDescription>
            </div>
            <Button onClick={() => setIsAddModalOpen(true)} className="w-full sm:w-auto">
                <UserPlus className="mr-2 h-4 w-4" /> Adicionar Motorista
            </Button>
        </div>
         <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
                placeholder="Filtrar por nome..." 
                value={nameFilter} 
                onChange={e => setNameFilter(e.target.value)} 
                className="pl-10 w-full md:w-1/2 lg:w-1/3" 
            />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {filteredDrivers.length > 0 ? filteredDrivers.map((driver) => (
          <Card key={driver.id}>
            <CardContent className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4 flex-1">
                    <Avatar className="h-16 w-16">
                        <AvatarImage src={driver.photoURL} alt={driver.name} />
                        <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h4 className="font-semibold">{driver.name}</h4>
                            <Badge variant={getStatusVariant(driver.status)}>{driver.status}</Badge>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <p><strong>Matrícula:</strong> {driver.matricula}</p>
                        <p><strong>Telefone:</strong> {driver.phone}</p>
                        <p className="sm:col-span-2"><strong>Veículo:</strong> {getVehicleInfo(driver.vehicleId)}</p>
                        </div>
                    </div>
                </div>
              <div className="flex gap-2 flex-wrap w-full md:w-auto">
                <Button variant="secondary" onClick={() => setEditingDriver(driver)} className="flex-grow md:flex-grow-0">
                  <Edit className="mr-2 h-4 w-4" /> Editar
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex-grow md:flex-grow-0">
                      Status <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" onCloseAutoFocus={(e) => e.preventDefault()}>
                    {availableStatuses.map((status) => (
                      <DropdownMenuItem
                        key={status}
                        disabled={driver.status === status}
                        onSelect={() => handleStatusChange(driver, status)}
                      >
                        {status}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                 <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="flex-grow md:flex-grow-0">
                      <Trash2 className="mr-2 h-4 w-4" /> Excluir
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta ação não pode ser desfeita. Isso excluirá permanentemente o motorista
                        e seus dados de autenticação.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteDriver(driver.id)}>
                        Confirmar Exclusão
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        )) : (
            <div className="text-center py-8 text-muted-foreground">
                <Users className="mx-auto h-12 w-12" />
                <p className="mt-4">Nenhum motorista encontrado com os filtros atuais.</p>
            </div>
        )}
      </CardContent>
      <AddDriverModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
      {editingDriver && (
        <EditDriverModal 
            isOpen={!!editingDriver} 
            onClose={() => setEditingDriver(null)} 
            driver={editingDriver}
        />
      )}
    </Card>
  );
}
