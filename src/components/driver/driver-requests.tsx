
"use client";

import { useState, useEffect } from "react";
import { useData } from "@/contexts/data-context";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Play, CalendarX2, Hand } from "lucide-react";
import type { Request } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { formatPhone } from "@/lib/utils";

export function DriverRequests() {
  const { requests, updateRequest, updateDriver, updateVehicle } = useData();
  const { user, refreshAuth } = useAuth();
  const { toast } = useToast();
  const [finishableRequests, setFinishableRequests] = useState<Set<string>>(new Set());

  useEffect(() => {
    const timers = new Map<string, NodeJS.Timeout>();

    requests.forEach(req => {
      if (req.status === 'Em Andamento' && !finishableRequests.has(req.id)) {
        const timer = setTimeout(() => {
          setFinishableRequests(prev => new Set(prev).add(req.id));
        }, 15 * 60 * 1000); // 15 minutes
        timers.set(req.id, timer);
      }
    });

    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [requests, finishableRequests]);


  if (!user || user.type !== 'driver') {
    return null;
  }

  const myRequests = requests.filter(
    r => r.assignedDriver?.id === user.data.id && r.status !== 'Cancelado'
  ).sort((a, b) => {
    // Sort by status first, then by date
    const statusOrder = { 'Aceito': 1, 'Em Andamento': 2, 'Finalizado': 4, 'Em Aberto': 3, 'Cancelado': 5 };
    const statusA = statusOrder[a.status] || 99;
    const statusB = statusOrder[b.status] || 99;
    if (statusA !== statusB) return statusA - statusB;
    return new Date(a.dataInicial).getTime() - new Date(b.dataInicial).getTime();
  });


  const handleStartRequest = (request: Request) => {
    if (!user || user.type !== 'driver') return;
    
    updateRequest(request.id, { status: 'Em Andamento' });
    updateDriver(user.data.id, { status: 'Em Demanda' });
     if(user.data.vehicleId) {
        updateVehicle(user.data.vehicleId, { status: 'Em Uso' as const, driverId: user.data.id });
    }
    toast({ title: "Demanda iniciada!", description: "Boa viagem!" });
    refreshAuth();
  };

  const handleFinishRequest = (requestId: string) => {
    if (!user || user.type !== 'driver') return;

    updateRequest(requestId, { status: 'Finalizado' });
    updateDriver(user.data.id, { status: 'Disponível' });
    if(user.data.vehicleId) {
        updateVehicle(user.data.vehicleId, { status: 'Disponível' as const });
    }
    refreshAuth();
    toast({ title: "Demanda finalizada com sucesso!" });
  };

  const getStatusColor = (status: Request['status']) => {
    switch (status) {
      case 'Em Aberto': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Aceito': return 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-300';
      case 'Finalizado': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Em Andamento': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  const openWhatsApp = (phone: string) => {
    const whatsappUrl = `https://wa.me/55${phone.replace(/\D/g, '')}`;
    window.open(whatsappUrl, '_blank');
  };

  const canStartRequest = user.data.status === 'Disponível';

  return (
    <div className="space-y-4">
      {myRequests.length > 0 ? myRequests.map((request) => (
        <Card key={request.id}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Protocolo: {request.protocolo}</CardTitle>
                <p className="text-sm text-muted-foreground">{request.setor}</p>
              </div>
              <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
             <div>
                <p><strong>Solicitante:</strong> {request.nomeSolicitante}</p>
                <p>
                    <strong>Contato:</strong>
                    <Button variant="link" className="p-0 h-auto ml-1 text-base" onClick={() => openWhatsApp(request.whatsapp)}>
                        {formatPhone(request.whatsapp)}
                    </Button>
                </p>
                 <p><strong>Passageiros:</strong></p>
                 <ul className="list-disc pl-5">
                    {request.passageiros.map((p, i) => (
                        <li key={i}>{p.nome} - <Button variant="link" className="p-0 h-auto text-base" onClick={() => openWhatsApp(p.telefone)}>{formatPhone(p.telefone)}</Button></li>
                    ))}
                 </ul>
            </div>
            <div>
                <p><strong>Data:</strong> {new Date(request.dataInicial).toLocaleDateString('pt-BR')} às {request.horaInicial}</p>
                <p><strong>Origem:</strong> {request.origem}, {request.bairroOrigem}</p>
                <p><strong>Destino:</strong> {request.destino}</p>
                <p><strong>Retorno:</strong> {new Date(request.dataRetorno).toLocaleDateString('pt-BR')} às {request.horaRetorno}</p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            {request.status === 'Aceito' && (
              <Button onClick={() => handleStartRequest(request)} variant="default" disabled={!canStartRequest}>
                <Play className="mr-2 h-4 w-4" /> Iniciar Demanda
              </Button>
            )}
            {request.status === 'Em Andamento' && finishableRequests.has(request.id) && (
              <Button onClick={() => handleFinishRequest(request.id)} className="bg-green-600 hover:bg-green-700">
                <Check className="mr-2 h-4 w-4" /> Finalizar Demanda
              </Button>
            )}
          </CardFooter>
        </Card>
      )) : (
        <div className="text-center py-8 text-muted-foreground border rounded-lg">
            <CalendarX2 className="mx-auto h-12 w-12" />
            <p className="mt-4">Nenhuma solicitação atribuída no momento.</p>
        </div>
      )}
    </div>
  );
}
