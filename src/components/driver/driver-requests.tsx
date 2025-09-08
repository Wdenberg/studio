"use client";

import { useData } from "@/contexts/data-context";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Play, CalendarX2 } from "lucide-react";
import type { Request } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";

export function DriverRequests() {
  const { requests, updateRequest, updateDriver } = useData();
  const { user, refreshAuth } = useAuth();
  const { toast } = useToast();

  if (!user || user.type !== 'driver') {
    return null;
  }

  const myRequests = requests.filter(
    r => r.assignedDriver?.id === user.data.id && r.status !== 'Cancelado'
  ).sort((a, b) => new Date(a.dataInicial).getTime() - new Date(b.dataInicial).getTime());

  const handleFinishRequest = (requestId: number) => {
    const request = requests.find(r => r.id === requestId);
    if (request) {
      updateRequest(requestId, { ...request, status: 'Finalizado' });
      updateDriver(user.data.id, { ...user.data, status: 'Disponível' });
      refreshAuth();
      toast({ title: "Demanda finalizada com sucesso!" });
    }
  };

   const getStatusColor = (status: Request['status']) => {
    switch (status) {
      case 'Em Aberto': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Finalizado': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Em Andamento': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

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
                <p><strong>Contato:</strong> {request.whatsapp}</p>
            </div>
            <div>
                <p><strong>Data:</strong> {new Date(request.dataInicial).toLocaleDateString('pt-BR')} às {request.horaInicial}</p>
                <p><strong>Destino:</strong> {request.destino}</p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            {request.status === 'Em Andamento' && (
              <Button onClick={() => handleFinishRequest(request.id)} className="bg-green-600 hover:bg-green-700">
                <Check className="mr-2 h-4 w-4" /> Finalizar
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
