"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { transportRequestSchema, type TransportRequestFormValues } from "@/lib/schemas";
import { setores, tipoChamadoOptions } from "@/lib/data";
import { AlertTriangle, ClipboardList, User, Route, Receipt, Eraser, Send, Bot, Sparkles, Loader2, Users, Download } from "lucide-react";
import React, { useState, useEffect } from "react";
import { PassengerFields } from "./passenger-fields";
import { useData } from "@/contexts/data-context";
import { completeTransportForm } from "@/ai/flows/form-completion-tool";
import { IMaskInput } from "react-imask";
import { RequestPreviewModal } from "./request-preview-modal";
import type { Request } from "@/lib/data";
import { generatePdf } from "@/lib/pdf-generator";


export function RequestForm() {
  const { toast } = useToast();
  const { addRequest } = useData();
  const [isTimeRestricted, setIsTimeRestricted] = useState(false);
  const [minDate, setMinDate] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [previewData, setPreviewData] = useState<TransportRequestFormValues | null>(null);

  const form = useForm<TransportRequestFormValues>({
    resolver: zodResolver(transportRequestSchema),
    defaultValues: {
      nomeSolicitante: "",
      email: "",
      whatsapp: "",
      setor: "",
      tipoChamado: "",
      justificativa: "",
      passageiros: [{ nome: "", telefone: "", cargo: "", cpf: "" }],
      origem: "",
      bairroOrigem: "",
      cidadeOrigem: "Recife",
      destino: "",
      dataInicial: "",
      horaInicial: "",
      dataRetorno: "",
      horaRetorno: "",
      tipoViagem: undefined,
      paradaTrajeto: undefined,
      infoComplementares: "",
      protocolo: "",
    },
  });

  const tipoChamado = form.watch("tipoChamado");
  const paradaTrajeto = form.watch("paradaTrajeto");

  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();
    
    let initialDate = now;
    if (hour >= 15) {
      setIsTimeRestricted(true);
      initialDate.setDate(initialDate.getDate() + 1);
    }
    const yyyy = initialDate.getFullYear();
    const mm = String(initialDate.getMonth() + 1).padStart(2, '0');
    const dd = String(initialDate.getDate()).padStart(2, '0');
    setMinDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const handleAiComplete = async () => {
    const userInput = form.getValues("aiPrompt");
    if (!userInput) {
      toast({
        variant: "destructive",
        title: "Entrada vazia",
        description: "Por favor, descreva sua necessidade para a IA.",
      });
      return;
    }
    setIsAiLoading(true);
    try {
      const currentFormState = form.getValues();
      const context = JSON.stringify(currentFormState, null, 2);
      
      const result = await completeTransportForm({ context, userInput });

      // Merge AI result with existing form data
      const newValues = { ...currentFormState, ...result };
      form.reset(newValues);

      toast({
        title: "Formulário preenchido pela IA",
        description: "Verifique os campos e complete o que for necessário.",
      });
    } catch (error) {
      console.error("AI form completion failed:", error);
      toast({
        variant: "destructive",
        title: "Erro da IA",
        description: "Não foi possível preencher o formulário. Tente novamente.",
      });
    } finally {
      setIsAiLoading(false);
    }
  };


  function onPreview(data: TransportRequestFormValues) {
    setPreviewData(data);
  }

  const handleConfirmSubmit = () => {
    if (!previewData) return;

    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const randomNumber = Math.floor(Math.random() * 90000) + 10000;
    const protocol = `${randomNumber}/${month}${year}`;

    const requestData: Request = {
        ...previewData,
        id: Date.now(),
        protocolo: protocol,
        status: 'Em Aberto',
        assignedDriver: null,
        dataHoraSolicitacao: new Date().toISOString(),
    };
    
    addRequest(requestData);
    
    toast({
      title: "Solicitação Enviada com Sucesso!",
      description: `Seu protocolo é: ${protocol}`,
      action: (
        <Button variant="outline" size="sm" onClick={() => generatePdf(requestData)}>
            <Download className="mr-2 h-4 w-4" />
            Baixar PDF
        </Button>
      ),
      duration: 15000, // Give user more time to download
    });
    
    setPreviewData(null);
    form.reset();
    form.setValue("passageiros", [{ nome: "", telefone: "", cargo: "", cpf: "" }]);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <ClipboardList className="h-8 w-8 text-primary" />
            Solicitação de Transporte
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isTimeRestricted && (
            <Alert variant="default" className="mb-6 bg-yellow-50 dark:bg-yellow-900/30 border-yellow-400 dark:border-yellow-600">
              <AlertTriangle className="h-4 w-4 !text-yellow-600 dark:!text-yellow-400" />
              <AlertTitle className="text-yellow-800 dark:text-yellow-300">Atenção ao Horário!</AlertTitle>
              <AlertDescription className="text-yellow-700 dark:text-yellow-400">
                Após as 15:00h, as solicitações só podem ser agendadas para datas futuras.
              </AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onPreview)} className="space-y-8">
              
              <Card className="bg-muted/30">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg gap-2">
                    <Sparkles className="text-primary" />
                    Assistente Getra AI
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="aiPrompt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descreva sua necessidade de transporte</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="Ex: Preciso de um carro para levar 2 técnicos para uma visita de manutenção na escola X amanhã de manhã, com retorno à tarde." rows={3} />
                        </FormControl>
                        <FormDescription>
                          Nossa IA irá preencher o máximo de campos possível com base na sua descrição.
                        </FormDescription>
                      </FormItem>
                    )}
                  />
                  <Button type="button" onClick={handleAiComplete} disabled={isAiLoading}>
                    {isAiLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Bot className="mr-2 h-4 w-4" />
                    )}
                    Preencher com IA
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg gap-2"><User className="text-primary"/>Informações do Solicitante</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="nomeSolicitante" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome do Solicitante *</FormLabel>
                      <FormControl><Input placeholder="Seu nome completo" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-mail *</FormLabel>
                      <FormControl><Input placeholder="seu.email@educacao.pe.gov.br" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Controller
                    control={form.control}
                    name="whatsapp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>WhatsApp *</FormLabel>
                        <FormControl>
                          <IMaskInput
                            {...field}
                            mask="(00) 00000-0000"
                            unmask={true}
                            onAccept={(value) => field.onChange(value)}
                            placeholder="(81) 99999-9999"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="md:col-span-2">
                    <FormField control={form.control} name="setor" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Setor Solicitante *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecione o setor" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {setores.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="md:col-span-2">
                    <FormField control={form.control} name="tipoChamado" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo de Chamado *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger></FormControl>
                          <SelectContent>
                             {tipoChamadoOptions.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  {tipoChamado === 'Outros' && (
                    <div className="md:col-span-2 fade-in">
                      <FormField control={form.control} name="justificativa" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Justificativa Detalhada *</FormLabel>
                          <FormControl><Textarea placeholder="Descreva detalhadamente o motivo da solicitação..." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg gap-2"><Users className="text-primary"/>Informações dos Passageiros</CardTitle>
                </CardHeader>
                <CardContent>
                    <PassengerFields control={form.control} errors={form.formState.errors} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg gap-2"><Route className="text-primary"/>Dados da Viagem</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="origem" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Origem da Demanda *</FormLabel>
                        <FormControl><Input placeholder="Endereço de partida" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="bairroOrigem" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bairro da Origem *</FormLabel>
                        <FormControl><Input placeholder="Bairro" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="cidadeOrigem" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cidade de Origem *</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="destino" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Destino (e endereço final) *</FormLabel>
                        <FormControl><Input placeholder="Endereço de destino" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="dataInicial" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data Inicial *</FormLabel>
                        <FormControl><Input type="date" min={minDate} {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="horaInicial" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hora Inicial *</FormLabel>
                        <FormControl><Input type="time" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="dataRetorno" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data Prevista de Retorno *</FormLabel>
                        <FormControl><Input type="date" min={minDate} {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="horaRetorno" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hora Prevista de Retorno *</FormLabel>
                        <FormControl><Input type="time" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                     <div className="md:col-span-2">
                        <FormField control={form.control} name="tipoViagem" render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel>Viagem de mais de um dia? *</FormLabel>
                            <FormControl>
                              <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl><RadioGroupItem value="Bate e volta" /></FormControl>
                                  <FormLabel className="font-normal">Bate e volta</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl><RadioGroupItem value="Com pernoite" /></FormControl>
                                  <FormLabel className="font-normal">Com pernoite</FormLabel>
                                </FormItem>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                     </div>
                      <div className="md:col-span-2">
                        <FormField control={form.control} name="paradaTrajeto" render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel>Haverá parada durante o trajeto? *</FormLabel>
                            <FormControl>
                              <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl><RadioGroupItem value="sim" /></FormControl>
                                  <FormLabel className="font-normal">Sim</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl><RadioGroupItem value="nao" /></FormControl>
                                  <FormLabel className="font-normal">Não</FormLabel>
                                </FormItem>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </div>
                      {paradaTrajeto === 'sim' && (
                        <div className="md:col-span-2 fade-in">
                          <FormField control={form.control} name="infoComplementares" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Informações Complementares *</FormLabel>
                              <FormControl><Textarea placeholder="Descreva as paradas que serão realizadas durante o trajeto..." {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                        </div>
                      )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg gap-2"><Receipt className="text-primary"/>Protocolo</CardTitle>
                </CardHeader>
                <CardContent>
                   <Input readOnly value={form.getValues("protocolo") || "Será gerado ao enviar"} className="bg-muted" />
                </CardContent>
              </Card>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <Button type="button" variant="outline" onClick={() => form.reset()} className="flex-1">
                  <Eraser className="mr-2 h-4 w-4" /> Limpar
                </Button>
                <Button type="submit" className="flex-1">
                  <Send className="mr-2 h-4 w-4" /> Enviar Solicitação
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      {previewData && (
        <RequestPreviewModal
          isOpen={!!previewData}
          onClose={() => setPreviewData(null)}
          data={previewData}
          onConfirm={handleConfirmSubmit}
        />
      )}
    </div>
  );
}
