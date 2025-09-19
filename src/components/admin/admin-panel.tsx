
"use client";

import { useAuth } from "@/contexts/auth-context";
import { AdminLogin } from "@/components/admin/login";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RequestsList } from "@/components/admin/requests-list";
import { DriversList } from "@/components/admin/drivers-list";
import { VehiclesList } from "@/components/admin/vehicles-list";
import { HistoryList } from "@/components/admin/history-list";
import { ClipboardList, Users, Car, Gauge, History, CheckCheck, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { ScrollArea, ScrollBar } from "../ui/scroll-area";
import { useData } from "@/contexts/data-context";
import { useMemo } from "react";

export function AdminPanel() {
  const { user } = useAuth();
  const { requests } = useData();

  const requestStats = useMemo(() => {
    const total = requests.length;
    const accepted = requests.filter(r => ['Aceito', 'Em Andamento', 'Finalizado'].includes(r.status)).length;
    const canceled = requests.filter(r => r.status === 'Cancelado').length;
    return { total, accepted, canceled };
  }, [requests]);

  if (!user || user.type !== 'admin') {
    return <AdminLogin />;
  }

  return (
    <div className="max-w-7xl mx-auto p-2 sm:p-4 lg:p-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Gauge className="h-8 w-8 text-primary" />
            Painel Administrativo
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3 mb-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total de Solicitações</CardTitle>
                        <ClipboardList className="h-5 w-5 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{requestStats.total}</div>
                        <p className="text-xs text-muted-foreground">Registradas no sistema</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Solicitações Aceitas</CardTitle>
                        <CheckCheck className="h-5 w-5 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{requestStats.accepted}</div>
                         <p className="text-xs text-muted-foreground">Aceitas, em andamento ou finalizadas</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Solicitações Canceladas</CardTitle>
                        <XCircle className="h-5 w-5 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{requestStats.canceled}</div>
                        <p className="text-xs text-muted-foreground">Canceladas pelo administrador</p>
                    </CardContent>
                </Card>
            </div>
          <Tabs defaultValue="requests" className="w-full">
            <ScrollArea className="w-full whitespace-nowrap">
              <TabsList className="grid w-full grid-cols-4 min-w-[500px]">
                <TabsTrigger value="requests"><ClipboardList className="mr-2 h-4 w-4" />Solicitações</TabsTrigger>
                <TabsTrigger value="drivers"><Users className="mr-2 h-4 w-4" />Motoristas</TabsTrigger>
                <TabsTrigger value="vehicles"><Car className="mr-2 h-4 w-4" />Veículos</TabsTrigger>
                <TabsTrigger value="history"><History className="mr-2 h-4 w-4" />Histórico</TabsTrigger>
              </TabsList>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
            <TabsContent value="requests" className="mt-4">
              <RequestsList />
            </TabsContent>
            <TabsContent value="drivers" className="mt-4">
              <DriversList />
            </TabsContent>
            <TabsContent value="vehicles" className="mt-4">
              <VehiclesList />
            </TabsContent>
            <TabsContent value="history" className="mt-4">
                <HistoryList />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
