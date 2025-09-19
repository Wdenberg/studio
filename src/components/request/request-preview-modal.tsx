
"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { User, Route, Users, Info, Send, Edit } from "lucide-react";
import type { TransportRequestFormValues, Address } from "@/lib/schemas";
import { formatCpf, formatPhone } from "@/lib/utils";

interface RequestPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: TransportRequestFormValues;
  onConfirm: () => void;
}

const formatAddress = (address: Address) => {
    if (!address?.logradouro) return "Endereço não preenchido";
    let fullAddress = `${address.logradouro}, ${address.numero}`;
    if (address.complemento) fullAddress += ` - ${address.complemento}`;
    fullAddress += ` - ${address.bairro}, ${address.cidade} - ${address.uf}, ${address.cep}`;
    return fullAddress;
}

export function RequestPreviewModal({ isOpen, onClose, data, onConfirm }: RequestPreviewModalProps) {
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Info />
            Confirme sua Solicitação
          </DialogTitle>
          <DialogDescription>
            Por favor, revise todos os detalhes da sua solicitação de transporte antes de confirmar.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 max-h-[60vh] overflow-y-auto p-4 border-t border-b">
          
          {/* Requester Details */}
          <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2 text-lg"><User/>Solicitante</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-sm bg-muted/50 p-4 rounded-md">
                <p><strong>Nome:</strong> {data.nomeSolicitante}</p>
                <p><strong>Email:</strong> {data.email}</p>
                <p><strong>Contato:</strong> {formatPhone(data.whatsapp)}</p>
                <p><strong>Setor:</strong> {data.setor}</p>
                <p className="md:col-span-2"><strong>Tipo:</strong> {data.tipoChamado}</p>
                {data.justificativa && <p className="md:col-span-2"><strong>Justificativa:</strong> {data.justificativa}</p>}
              </div>
          </div>
          
          {/* Travel Details */}
          <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2 text-lg"><Route/>Viagem</h4>
              <div className="space-y-2 text-sm bg-muted/50 p-4 rounded-md">
                <p><strong>Origem:</strong> {formatAddress(data.origem)}</p>
                <p><strong>Destino:</strong> {formatAddress(data.destino)}</p>
                <p><strong>Saída:</strong> {new Date(data.dataInicial + 'T00:00:00').toLocaleDateString('pt-BR')} às {data.horaInicial}</p>
                <p><strong>Retorno:</strong> {new Date(data.dataRetorno + 'T00:00:00').toLocaleDateString('pt-BR')} às {data.horaRetorno}</p>
                <p><strong>Tipo Viagem:</strong> {data.tipoViagem}</p>
                <p><strong>Paradas:</strong> {data.numParadas === "0" ? "Não" : `${data.numParadas} parada(s)`}</p>
                 {data.paradas && data.paradas.length > 0 && (
                    <div className="pl-4 mt-2 space-y-2">
                        {data.paradas.map((parada, index) => (
                            <div key={index} className="border-l-2 pl-3">
                                <p className="font-medium">Parada {index + 1}:</p>
                                <p>{formatAddress(parada)}</p>
                            </div>
                        ))}
                    </div>
                )}
                {data.infoComplementares && <p className="mt-2"><strong>Info Paradas:</strong> {data.infoComplementares}</p>}
              </div>
          </div>
            
          {/* Passengers Details */}
          <div>
            <h4 className="font-semibold flex items-center gap-2 text-lg mb-2"><Users/>Passageiros</h4>
            <div className="space-y-3">
              {data.passageiros.map((p, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-sm bg-muted/50 p-4 rounded-md">
                  <p className="md:col-span-2 font-medium">Passageiro {i + 1}</p>
                  <p><strong>Nome:</strong> {p.nome}</p>
                  <p><strong>CPF:</strong> {formatCpf(p.cpf)}</p>
                  <p><strong>Cargo:</strong> {p.cargo}</p>
                  <p><strong>Telefone:</strong> {formatPhone(p.telefone)}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
        <DialogFooter className="pt-4">
          <Button variant="outline" onClick={onClose}>
            <Edit className="mr-2 h-4 w-4"/>
            Editar Informações
          </Button>
          <Button onClick={onConfirm}>
            <Send className="mr-2 h-4 w-4"/>
            Confirmar e Enviar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
