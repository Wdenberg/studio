"use client";

import { useData } from "@/contexts/data-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car, Circle } from "lucide-react";
import type { Driver } from "@/lib/data";

type VehicleStatus = 'Disponível' | 'Em Demanda' | 'Indisponível';

export function VehiclesList() {
  const { drivers } = useData();

  const getVehicleStatus = (driverStatus: Driver['status']): VehicleStatus => {
    switch (driverStatus) {
      case 'Disponível':
        return 'Disponível';
      case 'Em Demanda':
        return 'Em Demanda';
      case 'Férias':
      case 'Folga':
        return 'Indisponível';
      default:
        return 'Indisponível';
    }
  };

  const getStatusVariant = (status: VehicleStatus) => {
    switch (status) {
      case 'Disponível':
        return 'default';
      case 'Em Demanda':
        return 'secondary';
      case 'Indisponível':
        return 'destructive';
      default:
        return 'outline';
    }
  };
  
  const getStatusColorClass = (status: VehicleStatus) => {
    switch (status) {
      case 'Disponível':
        return 'text-green-500';
      case 'Em Demanda':
        return 'text-blue-500';
      case 'Indisponível':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const vehicles = drivers.map(driver => ({
    id: driver.id,
    model: driver.carModel,
    plate: driver.carPlate,
    driverName: driver.name,
    status: getVehicleStatus(driver.status),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Car />Status dos Veículos</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vehicles.map((vehicle) => (
          <Card key={vehicle.id}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <h3 className="font-semibold">{vehicle.model}</h3>
              <Badge variant={getStatusVariant(vehicle.status)}>{vehicle.status}</Badge>
            </CardHeader>
            <CardContent>
                <div className="text-sm text-muted-foreground">
                    <p><strong>Placa:</strong> {vehicle.plate}</p>
                    <p><strong>Motorista:</strong> {vehicle.driverName}</p>
                </div>
                 <div className="mt-3 pt-3 border-t">
                    <div className="flex items-center text-xs text-muted-foreground">
                        <Circle className={`mr-2 h-3 w-3 fill-current ${getStatusColorClass(vehicle.status)}`} />
                        Status atual
                    </div>
                </div>
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}
