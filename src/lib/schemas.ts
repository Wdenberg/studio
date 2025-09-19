
import * as z from "zod";

const passengerSchema = z.object({
  nome: z.string().min(1, "Nome do passageiro é obrigatório."),
  telefone: z.string().min(10, "Telefone inválido.").max(11, "Telefone inválido."),
  cargo: z.string().min(1, "Cargo é obrigatório."),
  cpf: z.string().length(11, "CPF deve ter 11 dígitos."),
});

const addressSchema = z.object({
    cep: z.string().min(8, "CEP é obrigatório e deve conter 8 dígitos."),
    logradouro: z.string().min(1, "Logradouro é obrigatório."),
    numero: z.string().min(1, "Número é obrigatório."),
    complemento: z.string().optional(),
    bairro: z.string().min(1, "Bairro é obrigatório."),
    cidade: z.string().min(1, "Cidade é obrigatória."),
    uf: z.string().min(2, "UF é obrigatório.").max(2, "UF deve ter 2 caracteres."),
});

export type Address = z.infer<typeof addressSchema>;


export const transportRequestSchema = z.object({
  nomeSolicitante: z.string().min(1, "Nome do solicitante é obrigatório."),
  email: z.string().email("E-mail inválido."),
  whatsapp: z.string().min(10, "WhatsApp ou Ramal é obrigatório."),
  setor: z.string().min(1, "Setor é obrigatório."),
  tipoChamado: z.string().min(1, "Tipo de chamado é obrigatório."),
  justificativa: z.string().optional(),
  
  passageiros: z.array(passengerSchema).min(1, "É necessário adicionar pelo menos um passageiro."),

  origem: addressSchema,
  destino: addressSchema,
  paradas: z.array(addressSchema).optional(),
  
  dataInicial: z.string().min(1, "Data inicial é obrigatória."),
  horaInicial: z.string().min(1, "Hora inicial é obrigatória."),
  dataRetorno: z.string().min(1, "Data de retorno é obrigatória."),
  horaRetorno: z.string().min(1, "Hora de retorno é obrigatória."),
  
  tipoViagem: z.enum(["Bate e volta", "Com pernoite"], {
    required_error: "Selecione o tipo de viagem.",
  }),
  numParadas: z.string(),
  infoComplementares: z.string().optional(),
  protocolo: z.string().optional(),
}).superRefine((data, ctx) => {
    if (data.tipoChamado === 'Outros' && !data.justificativa) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['justificativa'],
            message: "Justificativa é obrigatória para o tipo 'Outros'.",
        });
    }
    
    const numParadas = parseInt(data.numParadas, 10);
    if (numParadas > 0 && (!data.paradas || data.paradas.length !== numParadas)) {
         ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['numParadas'],
            message: `Por favor, preencha os detalhes para todas as ${numParadas} paradas.`,
        });
    }

    const dataInicial = new Date(`${data.dataInicial}T${data.horaInicial}`);
    const dataRetorno = new Date(`${data.dataRetorno}T${data.horaRetorno}`);
    if(dataRetorno < dataInicial) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['dataRetorno'],
            message: "Data de retorno não pode ser anterior à data inicial.",
        });
    }
});

export type TransportRequestFormValues = z.infer<typeof transportRequestSchema>;
