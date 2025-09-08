"use client";

import { useAuth } from "@/contexts/auth-context";
import { DriverLogin } from "@/components/driver/login";
import { DriverRequests } from "@/components/driver/driver-requests";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SteeringWheel } from "lucide-react";
import type { Driver } from "@/lib/data";

export function DriverDashboard() {
  const { user } = useAuth();

  if (!user || user.type !== 'driver') {
    return <DriverLogin />;
  }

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

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-3 text-2xl">
              <SteeringWheel className="h-8 w-8 text-primary" />
              Minha Escala
            </CardTitle>
            <div className="text-right">
              <p className="font-semibold">{user.data.name}</p>
              <Badge variant={getStatusVariant(user.data.status)} className="mt-1">{user.data.status}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <DriverRequests />
        </CardContent>
      </Card>
    </div>
  );
}
