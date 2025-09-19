
"use client";

import { useState, useMemo } from "react";
import { useData } from "@/contexts/data-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, ClipboardList, Download, Filter, Search, Calendar as CalendarIcon, X, UserCheck, UserX as UserRoundX } from "lucide-react";
import type { Request, Driver, Vehicle } from "@/lib/data";
import { RequestDetailsModal } from "./request-details-modal";
import { exportToExcel } from "@/lib/excel-exporter";
import { useToast } from "@/hooks/use-toast";
import { Input } from "../ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { format } from "date-fns";
import { Calendar } from "../ui/calendar";

export function RequestsList() {
  const { requests, drivers, vehicles } = useData();
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [filter, setFilter] = useState('');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const { toast } = useToast();

  const handleExport = () => {
    try {
      const requestsWithVehicle = requests.map(r => {
        if (!r.assignedDriver) return r;
        const vehicle = vehicles.find(v => v.id === r.assignedDriver?.vehicleId);
        return {
          ...r,
          assignedDriver: {
            ...r.assignedDriver,
            carModel: vehicle?.model || 'N/A',
            carPlate: vehicle?.plate || 'N/A',
          }
        }
      });
      exportToExcel(requestsWithVehicle);
      toast({
        title: "Exportação bem-sucedida!",
        description: "A lista de solicitações foi exportada para XLSX.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Falha na exportação",
        description: "Não foi possível exportar os dados.",
      });
    }
  };

  const getStatusColor = (status: Request['status']) => {
    switch (status) {
      case 'Em Aberto': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Aceito': return 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-300';
      case 'Finalizado': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Cancelado': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'Em Andamento': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const filteredRequests = useMemo(() => {
    return requests
      .filter(req => {
        const protocolMatch = filter ? req.protocolo.includes(filter) : true;
        const dateMatch = date ? format(new Date(req.dataInicial), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd') : true;
        return protocolMatch && dateMatch;
      })
      .sort((a, b) => new Date(b.dataHoraSolicitacao).getTime() - new Date(a.dataHoraSolicitacao).getTime());
  }, [requests, filter, date]);

  const clearFilters = () => {
    setFilter('');
    setDate(undefined);
  };
  
  const getDriverStatusVariant = (status: Driver['status']): "default" | "secondary" | "destructive" | "outline" => {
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

  const availableDrivers = drivers.filter(d => d.status === 'Disponível');
  const onDemandDrivers = drivers.filter(d => d.status === 'Em Demanda');

  const getVehicleInfo = (vehicleId?: string | null) => {
    if (!vehicleId) return 'N/A';
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.model} - ${vehicle.plate}` : 'N/A';
  };

  return (
    <div className="space-y-6">
    <Card>
      <CardHeader className="flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <CardTitle className="flex items-center gap-2"><ClipboardList />Solicitações de Transporte</CardTitle>
            <CardDescription>Filtre e gerencie todas as solicitações</CardDescription>
        </div>
        <Button onClick={handleExport} variant="outline" className="w-full md:w-auto">
          <Download className="mr-2 h-4 w-4" /> Exportar para XLSX
        </Button>
      </CardHeader>
      <CardContent>
         <div className="flex flex-col sm:flex-row items-center flex-wrap gap-2 p-4 mb-6 border rounded-lg bg-muted/50">
           <h3 className="text-md font-semibold flex items-center gap-2 w-full sm:w-auto mb-2 sm:mb-0"><Filter size={16}/>Filtros</h3>
            <div className="relative w-full sm:w-auto flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar por protocolo..." value={filter} onChange={e => setFilter(e.target.value)} className="pl-10" />
            </div>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant={"outline"} className="w-full sm:w-auto justify-start text-left font-normal flex-1">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "dd/MM/yyyy") : <span>Filtrar por data</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                </PopoverContent>
            </Popover>
            <Button variant="ghost" onClick={clearFilters} className="text-muted-foreground w-full sm:w-auto">
                <X className="mr-2 h-4 w-4"/> Limpar
            </Button>
        </div>

        <div className="space-y-4">
            {filteredRequests.length > 0 ? filteredRequests.map((request) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                // The request.dataInicial is 'YYYY-MM-DD', which when passed to new Date() can have timezone issues.
                // By appending T00:00:00, we ensure it's parsed as local time at midnight.
                const requestDate = new Date(request.dataInicial + 'T00:00:00');

                let dateBanner = null;
                if (requestDate.getTime() === today.getTime()) {
                    dateBanner = <Badge className="bg-red-600 hover:bg-red-700 text-white shrink-0">Urgente</Badge>;
                } else if (requestDate > today) {
                    dateBanner = <Badge className="bg-green-600 hover:bg-green-700 text-white shrink-0">Agendamento Futuro</Badge>;
                }

                return (
                    <Card key={request.id} className="hover:bg-muted/50 transition-colors">
                        <CardContent className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h4 className="font-semibold">Protocolo: {request.protocolo}</h4>
                                <Badge className={`${getStatusColor(request.status)} shrink-0`}>{request.status}</Badge>
                                {dateBanner}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-sm text-muted-foreground">
                            <p><strong>Solicitante:</strong> {request.nomeSolicitante}</p>
                            <p><strong>Setor:</strong> {request.setor}</p>
                            <p><strong>Viagem:</strong> {new Date(request.dataInicial + 'T00:00:00').toLocaleDateString('pt-BR')} {request.horaInicial}</p>
                            <p><strong>Origem:</strong> {request.origem.logradouro}</p>
                            <p><strong>Destino:</strong> {request.destino.logradouro}</p>
                            <p><strong>Motorista:</strong> {request.assignedDriver?.name || 'N/A'}</p>
                            </div>
                        </div>
                        <Button variant="default" size="sm" onClick={() => setSelectedRequest(request)} className="w-full md:w-auto">
                            <Eye className="mr-2 h-4 w-4" /> Verificar
                        </Button>
                        </CardContent>
                    </Card>
                );
            }) : (
                <div className="text-center py-8 text-muted-foreground">
                    <ClipboardList className="mx-auto h-12 w-12" />
                    <p className="mt-4">Nenhuma solicitação encontrada com os filtros atuais.</p>
                </div>
            )}
        </div>
      </CardContent>
      <RequestDetailsModal request={selectedRequest} onClose={() => setSelectedRequest(null)} />
    </Card>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg"><UserCheck/>Motoristas Disponíveis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                {availableDrivers.length > 0 ? availableDrivers.map(driver => (
                     <div key={driver.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                        <div>
                            <p className="font-medium">{driver.name}</p>
                            <p className="text-sm text-muted-foreground">{getVehicleInfo(driver.vehicleId)}</p>
                        </div>
                        <Badge variant={getDriverStatusVariant(driver.status)}>{driver.status}</Badge>
                    </div>
                )) : <p className="text-sm text-muted-foreground text-center py-4">Nenhum motorista disponível.</p>}
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg"><UserRoundX/>Motoristas em Demanda</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                {onDemandDrivers.length > 0 ? onDemandDrivers.map(driver => (
                     <div key={driver.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                        <div>
                            <p className="font-medium">{driver.name}</p>
                            <p className="text-sm text-muted-foreground">{getVehicleInfo(driver.vehicleId)}</p>
                        </div>
                        <Badge variant={getDriverStatusVariant(driver.status)}>{driver.status}</Badge>
                    </div>
                )) : <p className="text-sm text-muted-foreground text-center py-4">Nenhum motorista em demanda.</p>}
            </CardContent>
        </Card>
    </div>
    </div>
  );
}

    