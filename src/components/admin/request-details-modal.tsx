
"use client";

import { useData } from "@/contexts/data-context";
import type { Request, Driver, Vehicle } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Check, X, Info, User, Users, Route, Trash2 } from "lucide-react";
import { useState, useMemo } from "react";
import { Badge } from "../ui/badge";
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
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";
import type { Address } from "@/lib/schemas";


interface RequestDetailsModalProps {
  request: Request | null;
  onClose: () => void;
}

const formatAddress = (address: Address) => {
    if (!address?.logradouro) return "Endereço não preenchido";
    let fullAddress = `${address.logradouro}, ${address.numero}`;
    if (address.complemento) fullAddress += ` - ${address.complemento}`;
    fullAddress += ` - ${address.bairro}, ${address.cidade} - ${address.uf}, ${address.cep}`;
    return fullAddress;
}

export function RequestDetailsModal({ request, onClose }: RequestDetailsModalProps) {
  const { drivers, vehicles, updateRequest, updateDriver, updateVehicle, deleteRequest } = useData();
  const [selectedDriverId, setSelectedDriverId] = useState<string>("");
  const [cancellationReason, setCancellationReason] = useState<string>("");
  const { toast } = useToast();

  const availableDrivers = useMemo(() => {
    return drivers.filter(d => d.status === 'Disponível' && d.vehicleId);
  }, [drivers]);

  const driverDetails = useMemo(() => {
    if (!selectedDriverId) return null;
    const driver = drivers.find(d => d.id === selectedDriverId);
    if (!driver) return null;
    const vehicle = vehicles.find(v => v.id === driver.vehicleId);
    return { driver, vehicle };
  }, [selectedDriverId, drivers, vehicles]);


  if (!request) return null;

  const getStatusColor = (status: Request['status']) => {
    switch (status) {
        case 'Em Aberto': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
        case 'Aceito': return 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-300';
        case 'Finalizado': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
        case 'Cancelado': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        case 'Em Andamento': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
        default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  }

  const handleConfirm = () => {
    if (!driverDetails || !driverDetails.driver || !driverDetails.vehicle) {
      toast({ variant: "destructive", title: "Selecione um motorista com veículo" });
      return;
    }

    const { driver, vehicle } = driverDetails;
    
    const updatedRequest = { 
      status: 'Aceito' as const, 
      assignedDriver: {
        ...driver,
        carModel: vehicle.model,
        carPlate: vehicle.plate
      }
    };
    updateRequest(request.id, updatedRequest);
    // Driver status is changed by the driver when they start the trip.

    toast({ title: "Solicitação confirmada e atribuída!" });

    const message = `Getra informa: sua solicitação foi confirmada. Protocolo: ${request.protocolo}. Motorista: ${driver.name}, Veículo: ${vehicle.model} (${vehicle.plate}), Contato: ${driver.phone}.`;
    const whatsappUrl = `https://wa.me/55${request.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');

    onClose();
  };

  const handleCancel = () => {
    if (!cancellationReason) {
        toast({ variant: "destructive", title: "Erro", description: "Por favor, selecione um motivo para o cancelamento." });
        return;
    }

    const updatedRequest: Partial<Request> = { status: 'Cancelado' as const, cancellationReason: cancellationReason };
    
    if (request.assignedDriver && request.status !== 'Finalizado' && request.status !== 'Cancelado') {
        const driver = drivers.find(d => d.id === request.assignedDriver?.id);
        if(driver) {
          updateDriver(driver.id, { status: 'Disponível' as const });
          if(driver.vehicleId) {
            updateVehicle(driver.vehicleId, { status: 'Disponível' as const });
          }
        }
    }

    updateRequest(request.id, updatedRequest);
    
    const message = `Getra informa: sua solicitação foi Cancelada. Protocolo: ${request.protocolo}. Motivo: ${cancellationReason}.`;
    const whatsappUrl = `https://wa.me/55${request.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');

    toast({ title: "Solicitação cancelada." });
    onClose();
  };

  const handleDelete = async () => {
    try {
      await deleteRequest(request.id);
       if (request.assignedDriver && request.status !== 'Finalizado' && request.status !== 'Cancelado') {
        const driver = drivers.find(d => d.id === request.assignedDriver?.id);
        if(driver) {
          updateDriver(driver.id, { status: 'Disponível' as const });
          if(driver.vehicleId) {
            updateVehicle(driver.vehicleId, { status: 'Disponível' as const });
          }
        }
    }
      toast({ title: "Solicitação Excluída", description: "A solicitação foi removida permanentemente." });
      onClose();
    } catch (error) {
      toast({ variant: "destructive", title: "Erro ao excluir", description: "Não foi possível remover a solicitação." });
    }
  };

  return (
    <Dialog open={!!request} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Info />Detalhes da Solicitação</DialogTitle>
          <DialogDescription>
            Protocolo: {request.protocolo} - <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
            {request.status === 'Cancelado' && request.cancellationReason && (
              <span className="text-xs text-red-500 ml-2">({request.cancellationReason})</span>
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 max-h-[60vh] overflow-y-auto p-4">
          {/* Details sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2"><User/>Solicitante</h4>
                <p className="text-sm"><strong>Nome:</strong> {request.nomeSolicitante}</p>
                <p className="text-sm"><strong>Email:</strong> {request.email}</p>
                <p className="text-sm"><strong>Contato:</strong> {request.whatsapp}</p>
                <p className="text-sm"><strong>Setor:</strong> {request.setor}</p>
                <p className="text-sm"><strong>Tipo:</strong> {request.tipoChamado}</p>
                {request.justificativa && <p className="text-sm"><strong>Justificativa:</strong> {request.justificativa}</p>}
            </div>
             <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2"><Route/>Viagem</h4>
                <p className="text-sm"><strong>Origem:</strong> {formatAddress(request.origem)}</p>
                <p className="text-sm"><strong>Destino:</strong> {formatAddress(request.destino)}</p>
                <p className="text-sm"><strong>Saída:</strong> {new Date(request.dataInicial + 'T00:00:00').toLocaleDateString('pt-BR')} às {request.horaInicial}</p>
                <p className="text-sm"><strong>Retorno:</strong> {new Date(request.dataRetorno + 'T00:00:00').toLocaleDateString('pt-BR')} às {request.horaRetorno}</p>
                <p className="text-sm"><strong>Tipo Viagem:</strong> {request.tipoViagem}</p>
                <p className="text-sm"><strong>Paradas:</strong> {request.numParadas === "0" ? "Não" : `${request.numParadas} parada(s)`}</p>
                {request.infoComplementares && <p className="text-sm"><strong>Info Paradas:</strong> {request.infoComplementares}</p>}
            </div>
          </div>
           {request.paradas && request.paradas.length > 0 && (
              <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-2"><Route/>Roteiro de Paradas</h4>
                   <div className="space-y-2">
                      {request.paradas.map((parada, index) => (
                          <div key={index} className="text-sm bg-muted/50 p-2 rounded-md">
                              <p><strong>Parada {index + 1}:</strong> {formatAddress(parada)}</p>
                          </div>
                      ))}
                  </div>
              </div>
            )}
          <div>
            <h4 className="font-semibold flex items-center gap-2 mb-2"><Users/>Passageiros</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {request.passageiros.map((p, i) => (
              <div key={i} className="text-sm bg-muted/50 p-2 rounded-md">
                <p><strong>Nome:</strong> {p.nome}</p>
                <p><strong>CPF:</strong> {p.cpf}</p>
                <p><strong>Cargo:</strong> {p.cargo}</p>
                <p><strong>Telefone:</strong> {p.telefone}</p>
              </div>
            ))}
            </div>
          </div>

          {/* Driver Assignment */}
          {request.status === 'Em Aberto' && (
            <div className="pt-4">
              <h4 className="font-semibold mb-2">Atribuir Motorista</h4>
              <Select onValueChange={setSelectedDriverId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um motorista disponível" />
                </SelectTrigger>
                <SelectContent>
                  {availableDrivers.length > 0 ? (
                    availableDrivers.map(d => {
                      const v = vehicles.find(v => v.id === d.vehicleId);
                      return <SelectItem key={d.id} value={d.id}>{d.name} - {v?.model || 'Sem veículo'}</SelectItem>
                    })
                  ) : (
                    <div className="p-2 text-center text-sm text-muted-foreground">Nenhum motorista disponível</div>
                  )}
                </SelectContent>
              </Select>
            </div>
          )}
          {request.assignedDriver && (
             <div className="pt-4">
              <h4 className="font-semibold mb-2">Motorista Atribuído</h4>
              <div className="bg-muted/50 p-3 rounded-md">
                <p><strong>Nome:</strong> {request.assignedDriver.name}</p>
                <p><strong>Veículo:</strong> {request.assignedDriver.carModel} ({request.assignedDriver.carPlate})</p>
                <p><strong>Contato:</strong> {request.assignedDriver.phone}</p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter className="flex-wrap justify-between sm:justify-end">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="bg-red-700 hover:bg-red-800"><Trash2 className="mr-2 h-4 w-4"/>Excluir Solicitação</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Tem certeza que deseja excluir?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação é irreversível e excluirá permanentemente a solicitação. O motorista e o solicitante não serão notificados.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>Confirmar Exclusão</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Fechar</Button>
            {request.status !== 'Cancelado' && request.status !== 'Finalizado' && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive"><X className="mr-2 h-4 w-4"/>Cancelar Solicitação</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancelar Solicitação</AlertDialogTitle>
                    <AlertDialogDescription>
                      Selecione o motivo do cancelamento. O solicitante será notificado.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <RadioGroup value={cancellationReason} onValueChange={setCancellationReason} className="my-4 space-y-2">
                      <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Sem motorista disponível" id="r1" />
                          <Label htmlFor="r1">Sem motorista disponível</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Fora do horário de solicitação" id="r2" />
                          <Label htmlFor="r2">Fora do horário de solicitação</Label>
                      </div>
                  </RadioGroup>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Voltar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleCancel} disabled={!cancellationReason}>Confirmar Cancelamento</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            {request.status === 'Em Aberto' && (
              <Button onClick={handleConfirm} disabled={!selectedDriverId}>
                <Check className="mr-2 h-4 w-4"/>Confirmar e Atribuir
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    