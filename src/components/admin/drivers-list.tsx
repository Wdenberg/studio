"use client";

import { useState } from "react";
import { useData } from "@/contexts/data-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Users, ChevronDown, Edit } from "lucide-react";
import type { Driver } from "@/lib/data";
import { AddDriverModal } from "./add-driver-modal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditDriverModal } from "./edit-driver-modal";

export function DriversList() {
  const { drivers, updateDriver } = useData();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);

  const getStatusVariant = (status: Driver['status']): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'Disponível':
        return 'default';
      case 'Em Demanda':
        return 'secondary';
      case 'Férias':
        return 'outline';
      case 'Folga':
        return 'outline';
      default:
        return 'destructive';
    }
  };

  const handleStatusChange = (driver: Driver, newStatus: Driver['status']) => {
    if (driver.status !== newStatus) {
      updateDriver(driver.id, { ...driver, status: newStatus });
    }
  };
  
  const availableStatuses: Driver['status'][] = ['Disponível', 'Férias', 'Folga'];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2"><Users />Gerenciar Motoristas</CardTitle>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <UserPlus className="mr-2 h-4 w-4" /> Adicionar Motorista
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {drivers.length > 0 ? drivers.map((driver) => (
          <Card key={driver.id}>
            <CardContent className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center">
              <div className="flex-1 mb-4 md:mb-0">
                <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-semibold">{driver.name}</h4>
                    <Badge variant={getStatusVariant(driver.status)}>{driver.status}</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <p><strong>Matrícula:</strong> {driver.matricula}</p>
                  <p><strong>Telefone:</strong> {driver.phone}</p>
                  <p><strong>Veículo:</strong> {driver.carModel}</p>
                  <p><strong>Placa:</strong> {driver.carPlate}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setEditingDriver(driver)}>
                  <Edit className="mr-2 h-4 w-4" /> Editar
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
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
              </div>
            </CardContent>
          </Card>
        )) : (
            <div className="text-center py-8 text-muted-foreground">
                <Users className="mx-auto h-12 w-12" />
                <p className="mt-4">Nenhum motorista cadastrado.</p>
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
