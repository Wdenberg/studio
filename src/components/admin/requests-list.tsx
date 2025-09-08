"use client";

import { useState } from "react";
import { useData } from "@/contexts/data-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, ClipboardList, Download } from "lucide-react";
import type { Request } from "@/lib/data";
import { RequestDetailsModal } from "./request-details-modal";
import { exportToExcel } from "@/lib/excel-exporter";
import { useToast } from "@/hooks/use-toast";

export function RequestsList() {
  const { requests } = useData();
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const { toast } = useToast();

  const handleExport = () => {
    try {
      exportToExcel(requests);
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
      case 'Em Aberto':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Finalizado':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Cancelado':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'Em Andamento':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const sortedRequests = [...requests].sort((a, b) => new Date(b.dataHoraSolicitacao).getTime() - new Date(a.dataHoraSolicitacao).getTime());

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2"><ClipboardList />Solicitações de Transporte</CardTitle>
        <Button onClick={handleExport} variant="outline">
          <Download className="mr-2 h-4 w-4" /> Exportar para XLSX
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {sortedRequests.length > 0 ? sortedRequests.map((request) => (
          <Card key={request.id} className="hover:bg-muted/50 transition-colors">
            <CardContent className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center">
              <div className="flex-1 mb-4 md:mb-0">
                <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-semibold">Protocolo: {request.protocolo}</h4>
                    <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <p><strong>Solicitante:</strong> {request.nomeSolicitante}</p>
                  <p><strong>Setor:</strong> {request.setor}</p>
                  <p><strong>Viagem:</strong> {new Date(request.dataInicial).toLocaleDateString('pt-BR')} {request.horaInicial}</p>
                  <p><strong>Origem:</strong> {request.origem}</p>
                  <p><strong>Destino:</strong> {request.destino}</p>
                   <p><strong>Motorista:</strong> {request.assignedDriver?.name || 'N/A'}</p>
                </div>
              </div>
              <Button variant="default" size="sm" onClick={() => setSelectedRequest(request)}>
                <Eye className="mr-2 h-4 w-4" /> Verificar
              </Button>
            </CardContent>
          </Card>
        )) : (
            <div className="text-center py-8 text-muted-foreground">
                <ClipboardList className="mx-auto h-12 w-12" />
                <p className="mt-4">Nenhuma solicitação encontrada.</p>
            </div>
        )}
      </CardContent>
      <RequestDetailsModal request={selectedRequest} onClose={() => setSelectedRequest(null)} />
    </Card>
  );
}
