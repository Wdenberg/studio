
import * as XLSX from 'xlsx';
import type { Request } from './data';
import type { Address } from './schemas';

const formatAddress = (address: Address) => {
    if (!address?.logradouro) return "N/A";
    let fullAddress = `${address.logradouro}, ${address.numero}`;
    if (address.complemento) fullAddress += ` - ${address.complemento}`;
    fullAddress += `, ${address.bairro}, ${address.cidade} - ${address.uf}`;
    return fullAddress;
}

export const exportToExcel = (requests: Request[]) => {
  // Flatten the data
  const flattenedData = requests.flatMap(req => 
    req.passageiros.map(p => ({
      'Protocolo': req.protocolo,
      'Status': req.status,
      'Data Solicitação': new Date(req.dataHoraSolicitacao).toLocaleString('pt-BR'),
      'Nome Solicitante': req.nomeSolicitante,
      'Email Solicitante': req.email,
      'WhatsApp Solicitante': req.whatsapp,
      'Setor': req.setor,
      'Tipo Chamado': req.tipoChamado,
      'Justificativa': req.justificativa,
      'Origem': formatAddress(req.origem),
      'Destino': formatAddress(req.destino),
      'Data Saída': new Date(req.dataInicial + 'T00:00:00').toLocaleDateString('pt-BR'),
      'Hora Saída': req.horaInicial,
      'Data Retorno': new Date(req.dataRetorno + 'T00:00:00').toLocaleDateString('pt-BR'),
      'Hora Retorno': req.horaRetorno,
      'Tipo Viagem': req.tipoViagem,
      'Nº Paradas': req.numParadas,
      'Info Paradas': req.infoComplementares,
      'Motorista': req.assignedDriver?.name,
      'Veículo': req.assignedDriver ? `${req.assignedDriver.carModel} (${req.assignedDriver.carPlate})` : '',
      'Nome Passageiro': p.nome,
      'CPF Passageiro': p.cpf,
      'Cargo Passageiro': p.cargo,
      'Telefone Passageiro': p.telefone,
    }))
  );

  const worksheet = XLSX.utils.json_to_sheet(flattenedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Solicitacoes');

  // Set column widths
  const colWidths = [
    { wch: 15 }, // Protocolo
    { wch: 15 }, // Status
    { wch: 20 }, // Data Solicitação
    { wch: 30 }, // Nome Solicitante
    { wch: 30 }, // Email Solicitante
    { wch: 20 }, // WhatsApp Solicitante
    { wch: 20 }, // Setor
    { wch: 20 }, // Tipo Chamado
    { wch: 40 }, // Justificativa
    { wch: 40 }, // Origem
    { wch: 40 }, // Destino
    { wch: 15 }, // Data Saída
    { wch: 10 }, // Hora Saída
    { wch: 15 }, // Data Retorno
    { wch: 10 }, // Hora Retorno
    { wch: 15 }, // Tipo Viagem
    { wch: 10 }, // Nº Paradas
    { wch: 40 }, // Info Paradas
    { wch: 30 }, // Motorista
    { wch: 30 }, // Veículo
    { wch: 30 }, // Nome Passageiro
    { wch: 20 }, // CPF Passageiro
    { wch: 20 }, // Cargo Passageiro
    { wch: 20 }, // Telefone Passageiro
  ];
  worksheet['!cols'] = colWidths;
  
  XLSX.writeFile(workbook, `GETRA_Solicitacoes_${new Date().toISOString().split('T')[0]}.xlsx`);
};

    