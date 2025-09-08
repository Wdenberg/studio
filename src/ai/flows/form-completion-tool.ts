'use server';

/**
 * @fileOverview AI tool that assists users in completing the transport request form.
 *
 * - completeTransportForm - A function that handles the form completion process.
 * - CompleteTransportFormInput - The input type for the completeTransportForm function.
 * - CompleteTransportFormOutput - The return type for the completeTransportForm function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CompleteTransportFormInputSchema = z.object({
  context: z
    .string()
    .describe('Contextual information to help complete the transport request form.'),
  userInput: z.string().describe('User input to guide the form completion process.'),
});
export type CompleteTransportFormInput = z.infer<
  typeof CompleteTransportFormInputSchema
>;

const CompleteTransportFormOutputSchema = z.object({
  nomeSolicitante: z.string().optional().describe('Name of the requester.'),
  email: z.string().email().optional().describe('Email of the requester.'),
  whatsapp: z.string().optional().describe('WhatsApp or phone number of the requester.'),
  setor: z.string().optional().describe('Requesting sector.'),
  tipoChamado: z.string().optional().describe('Type of request.'),
  justificativa: z.string().optional().describe('Detailed justification for the request.'),
  origem: z.string().optional().describe('Origin of the demand.'),
  bairroOrigem: z.string().optional().describe('Neighborhood of origin.'),
  cidadeOrigem: z.string().optional().describe('City of origin.'),
  destino: z.string().optional().describe('Destination (and final address).'),
  dataInicial: z.string().optional().describe('Initial date of travel.'),
  horaInicial: z.string().optional().describe('Initial time of travel.'),
  dataRetorno: z.string().optional().describe('Expected return date.'),
  horaRetorno: z.string().optional().describe('Expected return time.'),
  tipoViagem: z.string().optional().describe('Type of trip (round trip / overnight).'),
  paradaTrajeto:
    z.string().optional().describe('Whether there will be a stop during the journey.'),
  infoComplementares:
    z.string().optional().describe('Complementary information about the stops during the journey.'),
});
export type CompleteTransportFormOutput = z.infer<
  typeof CompleteTransportFormOutputSchema
>;

export async function completeTransportForm(
  input: CompleteTransportFormInput
): Promise<CompleteTransportFormOutput> {
  return completeTransportFormFlow(input);
}

const prompt = ai.definePrompt({
  name: 'completeTransportFormPrompt',
  input: {schema: CompleteTransportFormInputSchema},
  output: {schema: CompleteTransportFormOutputSchema},
  prompt: `Based on the provided context and user input, complete the transport request form. Only fill in fields for which you have information.

Context: {{{context}}}
User Input: {{{userInput}}}

Fill in the following fields:
- nomeSolicitante
- email
- whatsapp
- setor
- tipoChamado
- justificativa
- origem
- bairroOrigem
- cidadeOrigem
- destino
- dataInicial
- horaInicial
- dataRetorno
- horaRetorno
- tipoViagem
- paradaTrajeto
- infoComplementares`,
});

const completeTransportFormFlow = ai.defineFlow(
  {
    name: 'completeTransportFormFlow',
    inputSchema: CompleteTransportFormInputSchema,
    outputSchema: CompleteTransportFormOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
