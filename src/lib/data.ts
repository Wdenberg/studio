
import type { Address } from './schemas';

export const setores = [
    { value: "BPE", label: "BPE - BIBLIOTECA DO ESTADO" },
    { value: "CAC", label: "CAC - COORDENAÇÃO DE AÇÕES CULTURAIS" },
    { value: "CENSO", label: "CENSO - CONSELHO DE ALIMENTAÇÃO ESCOLAR DE PERNAMBUCO" },
    { value: "GAB", label: "GAB - GABINETE" },
    { value: "GAP", label: "GAP - GERÊNCIA DE ADMINISTRAÇÃO DE PESSOAS" },
    { value: "SUED", label: "SUED - SUPERINTENDÊNCIA DE ORGANIZAÇÃO DA REDE ESCOLAR" },
    { value: "GEAPE", label: "GEAPE - GERÊNCIA DE AVALIAÇÃO DE MONITORAMENTO DAS POLÍTICAS EDUCACIONAIS" },
    { value: "GAPE", label: "GAPE - GERÊNCIA DE APOIO AOS PROJETOS EXECUTIVOS" },
    { value: "GETRAN", label: "GETRAN - GERÊNCIA DE TRANSPORTE" },
    { value: "GGADM", label: "GGADM - GERÊNCIA GERAL DE ADMINISTRAÇÃO" },
    { value: "GREE_CARUARU", label: "GREE Caruaru - GERÊNCIA REGIONAL DE EDUCAÇÃO AGRESTE CENTRO NORTE" },
    { value: "GREE_RECIFE_NORTE", label: "GRE RN - GERÊNCIA REGIONAL DE EDUCAÇÃO RECIFE NORTE" },
    { value: "GREE_RECIFE_SUL", label: "GRE RS - GERÊNCIA REGIONAL DE EDUCAÇÃO RECIFE SUL" },
];

export const tipoChamadoOptions = [
    { value: "Capacitação", label: "Capacitação" },
    { value: "Entregas de Documentos", label: "Entregas de Documentos" },
    { value: "Entrega de Materiais", label: "Entrega de Materiais" },
    { value: "Extra Horário", label: "Extra Horário" },
    { value: "Fiscalização", label: "Fiscalização" },
    { value: "Monitoramento", label: "Monitoramento" },
    { value: "Visita Técnica", label: "Visita Técnica" },
    { value: "Reunião", label: "Reunião" },
    { value: "Serviços de Manutenção", label: "Serviços de Manutenção" },
    { value: "Outros", label: "Outros (Citar na Justificativa)" },
];

export interface Passenger {
    nome: string;
    telefone: string;
    cargo: string;
    cpf: string;
}

export interface Vehicle {
    id: string;
    model: string;
    plate: string;
    status: 'Disponível' | 'Em Uso' | 'Em Manutenção';
    driverId?: string | null;
    photoURL?: string;
}


export interface Driver {
    id: string;
    name: string;
    matricula: string;
    email?: string;
    phone: string;
    photoURL?: string;
    vehicleId?: string | null;
    password?: string;
    status: 'Disponível' | 'Em Demanda' | 'Férias' | 'Folga';
}

export interface Request {
    id: string;
    protocolo: string;
    dataHoraSolicitacao: string;
    status: 'Em Aberto' | 'Aceito' | 'Em Andamento' | 'Finalizado' | 'Cancelado';
    nomeSolicitante: string;
    email: string;
    whatsapp: string;
    setor: string;
    tipoChamado: string;
    justificativa?: string;
    passageiros: Passenger[];
    origem: Address;
    destino: Address;
    paradas?: Address[];
    dataInicial: string;
    horaInicial: string;
    dataRetorno: string;
    horaRetorno: string;
    tipoViagem: 'Bate e volta' | 'Com pernoite';
    numParadas: string;
    infoComplementares?: string;
    assignedDriver: (Driver & { carModel: string; carPlate: string; }) | null;
    cancellationReason?: string;
}
/*
export const defaultDrivers: Omit<Driver, 'id' | 'vehicleId'>[] = [
    {
        name: 'João Silva',
        matricula: '12345',
        email: 'joao.silva@getra.com.br',
        phone: '(81) 99999-1111',
        password: 'driver123',
        status: 'Disponível'
    },
    {
        name: 'Maria Santos',
        matricula: '67890',
        email: 'maria.santos@getra.com.br',
        phone: '(81) 99999-2222',
        password: 'driver456',
        status: 'Disponível'
    },
     {
        name: 'Carlos Pereira',
        matricula: '54321',
        email: 'carlos.pereira@getra.com.br',
        phone: '(81) 99999-3333',
        password: 'driver789',
        status: 'Disponível'
    }
];

export const defaultVehicles: Omit<Vehicle, 'id' | 'driverId'>[] = [
    {
        model: 'Toyota Corolla',
        plate: 'ABC-1234',
        status: 'Disponível',
    },
    {
        model: 'Honda Civic',
        plate: 'DEF-5678',
        status: 'Disponível',
    },
    {
        model: 'Hyundai HB20',
        plate: 'GHI-9012',
        status: 'Disponível',
    },
    {
        model: 'Fiat Mobi',
        plate: 'JKL-3456',
        status: 'Disponível',
    }
];
*/