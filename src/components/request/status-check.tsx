
"use client";

import { useState } from 'react';
import { useData } from '@/contexts/data-context';
import type { Request } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Search, Info, User, Route, Users, AlertCircle, FileX2, Car } from 'lucide-react';
import { Badge } from '../ui/badge';
import { formatCpf, formatPhone } from '@/lib/utils';
import type { Address } from '@/lib/schemas';

const formatAddress = (address: Address) => {
    if (!address?.logradouro) return "Endereço não preenchido";
    let fullAddress = `${address.logradouro}, ${address.numero}`;
    if (address.complemento) fullAddress += ` - ${address.complemento}`;
    fullAddress += ` - ${address.bairro}, ${address.cidade} - ${address.uf}, ${address.cep}`;
    return fullAddress;
}

export function StatusCheck() {
  const [protocol, setProtocol] = useState('');
  const [searchResult, setSearchResult] = useState<Request | null | 'not-found'>(null);
  const { requests } = useData();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!protocol) return;

    const foundRequest = requests.find(r => r.protocolo === protocol.trim());
    setSearchResult(foundRequest || 'not-found');
  };

  const getStatusColor = (status: Request['status']) => {
    switch (status) {
        case 'Em Aberto': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
        case 'Finalizado': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
        case 'Cancelado': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        case 'Em Andamento': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
        default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-2 sm:p-4 lg:p-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Search className="h-8 w-8 text-primary" />
            Consultar Status da Solicitação
          </CardTitle>
          <CardDescription>
            Digite o número do protocolo para verificar o andamento da sua solicitação.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 mb-6">
            <Input
              type="text"
              placeholder="Ex: 12345/2024"
              value={protocol}
              onChange={(e) => setProtocol(e.target.value)}
              className="flex-grow"
            />
            <Button type="submit" className="w-full sm:w-auto">
              <Search className="mr-2 h-4 w-4" />
              Buscar
            </Button>
          </form>

          {searchResult === 'not-found' && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Protocolo não encontrado</AlertTitle>
              <AlertDescription>
                Verifique o número do protocolo e tente novamente.
              </AlertDescription>
            </Alert>
          )}

          {searchResult && typeof searchResult === 'object' && (
            <Card className="fade-in">
              <CardHeader>
                <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <span className='flex items-center gap-2'><Info/> Detalhes da Solicitação</span>
                    <Badge className={getStatusColor(searchResult.status)}>{searchResult.status}</Badge>
                </CardTitle>
                <CardDescription>Protocolo: {searchResult.protocolo}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                  {/* Requester Details */}
                  <div className="space-y-2">
                    <h4 className="font-semibold flex items-center gap-2 text-lg"><User/>Solicitante</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-sm bg-muted/50 p-4 rounded-md">
                        <p><strong>Nome:</strong> {searchResult.nomeSolicitante}</p>
                        <p><strong>Setor:</strong> {searchResult.setor}</p>
                    </div>
                  </div>
                  {/* Travel Details */}
                  <div className="space-y-2">
                      <h4 className="font-semibold flex items-center gap-2 text-lg"><Route/>Viagem</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-sm bg-muted/50 p-4 rounded-md">
                        <p><strong>Origem:</strong> {formatAddress(searchResult.origem)}</p>
                        <p><strong>Destino:</strong> {formatAddress(searchResult.destino)}</p>
                        <p><strong>Saída:</strong> {new Date(searchResult.dataInicial + 'T00:00:00').toLocaleDateString('pt-BR')} às {searchResult.horaInicial}</p>
                        <p><strong>Retorno:</strong> {new Date(searchResult.dataRetorno + 'T00:00:00').toLocaleDateString('pt-BR')} às {searchResult.horaRetorno}</p>
                      </div>
                  </div>
                   {/* Driver Details */}
                   {searchResult.assignedDriver && (
                    <div className="space-y-2">
                        <h4 className="font-semibold flex items-center gap-2 text-lg"><Car/>Motorista Atribuído</h4>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-sm bg-muted/50 p-4 rounded-md">
                            <p><strong>Nome:</strong> {searchResult.assignedDriver.name}</p>
                            <p><strong>Veículo:</strong> {searchResult.assignedDriver.carModel} ({searchResult.assignedDriver.carPlate})</p>
                            <p className="md:col-span-2"><strong>Contato:</strong> {formatPhone(searchResult.assignedDriver.phone)}</p>
                        </div>
                    </div>
                   )}

                   {searchResult.status === 'Cancelado' && (
                     <Alert variant="destructive">
                        <FileX2 className="h-4 w-4" />
                        <AlertTitle>Solicitação Cancelada</AlertTitle>
                        <AlertDescription>
                            Motivo: {searchResult.cancellationReason || "Não especificado"}.
                        </AlertDescription>
                    </Alert>
                   )}
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

    