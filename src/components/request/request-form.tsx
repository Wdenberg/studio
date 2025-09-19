
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller, useFieldArray } from "react-hook-form";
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
import { AlertTriangle, ClipboardList, User, Route, Receipt, Eraser, Send, Users, Download, Info } from "lucide-react";
import React, { useState, useEffect } from "react";
import { PassengerFields } from "./passenger-fields";
import { useData } from "@/contexts/data-context";
import { IMaskInput } from "react-imask";
import { RequestPreviewModal } from "./request-preview-modal";
import { generatePdf } from "@/lib/pdf-generator";
import { AddressFields } from "./address-fields";

export function RequestForm() {
  const { toast } = useToast();
  const { addRequest } = useData();
  const [isTimeRestricted, setIsTimeRestricted] = useState(false);
  const [minDate, setMinDate] = useState('');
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
      origem: { cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" },
      destino: { cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" },
      paradas: [],
      dataInicial: "",
      horaInicial: "",
      dataRetorno: "",
      horaRetorno: "",
      tipoViagem: undefined,
      numParadas: "0",
      infoComplementares: "",
      protocolo: "",
    },
  });
  
  const { fields: paradaFields, append: appendParada, remove: removeParada } = useFieldArray({
    control: form.control,
    name: "paradas"
  });

  const tipoChamado = form.watch("tipoChamado");
  const numParadas = form.watch("numParadas");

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

  useEffect(() => {
    const count = parseInt(numParadas, 10) || 0;
    const currentCount = paradaFields.length;
    if (count > currentCount) {
        for (let i = currentCount; i < count; i++) {
            appendParada({ cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" }, { shouldFocus: false });
        }
    } else if (count < currentCount) {
        for (let i = currentCount - 1; i >= count; i--) {
            removeParada(i);
        }
    }
  }, [numParadas, appendParada, removeParada, paradaFields.length]);


  function onPreview(data: TransportRequestFormValues) {
    setPreviewData(data);
  }

  const handleConfirmSubmit = async () => {
    if (!previewData) return;

    const protocol = await addRequest(previewData);
    
    toast({
      title: "Solicitação Enviada com Sucesso!",
      description: `Seu protocolo é: ${protocol}`,
      action: (
        <Button variant="outline" size="sm" onClick={() => generatePdf({ ...previewData, id: '', protocolo: protocol, dataHoraSolicitacao: new Date().toISOString(), status: 'Em Aberto', assignedDriver: null, cancellationReason: '' })}>
            <Download className="mr-2 h-4 w-4" />
            Baixar PDF
        </Button>
      ),
      duration: 15000, // Give user more time to download
    });
    
    setPreviewData(null);
    form.reset();
    form.setValue("passageiros", [{ nome: "", telefone: "", cargo: "", cpf: "" }]);
    form.setValue("paradas", []);
  };

  return (
    <div className="max-w-4xl mx-auto p-2 sm:p-4 lg:p-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <ClipboardList className="h-8 w-8 text-primary" />
            Solicitação de Transporte
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="default" className="mb-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Termos de Uso do Transporte</AlertTitle>
            <AlertDescription>
                <p className="mb-2">As solicitações de transporte de passageiros devem seguir as orientações abaixo:</p>
                <ul className="list-disc list-inside space-y-1">
                    <li>As solicitações de demandas deverão ser solicitadas até as 13 horas do dia anterior</li>
                    <li>Solicitações para viagens acima de 250 km ou que necessitem de pernoite fora da Região Metropolitana do Recife, devem ser solicitadas com, no mínimo, 36 horas de antecedência. Considerando que viagens às segundas-feiras devem ser feitas até a quinta-feira da semana anterior.</li>
                    <li>Solicitações para viagens interestaduais, deverão ser feitas com, no mínimo, 72 horas de antecedência, para que haja o planejamento antecipado da demanda e a definição do melhor formato de transporte.</li>
                </ul>
            </AlertDescription>
          </Alert>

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
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg gap-2"><User className="text-primary"/>Informações do Solicitante</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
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
                <CardContent className="space-y-6">
                    <AddressFields 
                        control={form.control}
                        setValue={form.setValue}
                        errors={form.formState.errors}
                        clearErrors={form.clearErrors}
                        fieldName="origem"
                        title="Endereço de Origem"
                    />

                    <AddressFields 
                        control={form.control}
                        setValue={form.setValue}
                        errors={form.formState.errors}
                        clearErrors={form.clearErrors}
                        fieldName="destino"
                        title="Endereço de Destino"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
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
                    </div>
                     <div className="md:col-span-2">
                        <FormField control={form.control} name="tipoViagem" render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel>Viagem de mais de um dia? *</FormLabel>
                            <FormControl>
                              <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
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
                        <FormField
                            control={form.control}
                            name="numParadas"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Haverá parada durante o trajeto? *</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione o número de paradas" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    <SelectItem value="0">Não</SelectItem>
                                    <SelectItem value="1">1 parada</SelectItem>
                                    <SelectItem value="2">2 paradas</SelectItem>
                                    <SelectItem value="3">3 paradas</SelectItem>
                                    <SelectItem value="4">4 paradas</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                      </div>
                      
                      {paradaFields.map((field, index) => (
                          <div key={field.id} className="fade-in">
                              <AddressFields
                                  control={form.control}
                                  setValue={form.setValue}
                                  errors={form.formState.errors}
                                  clearErrors={form.clearErrors}
                                  fieldName={`paradas.${index}`}
                                  title={`Endereço da Parada ${index + 1}`}
                              />
                          </div>
                      ))}

                      {parseInt(numParadas) > 0 && (
                        <div className="md:col-span-2 fade-in">
                          <FormField control={form.control} name="infoComplementares" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Informações Complementares sobre as paradas</FormLabel>
                              <FormControl><Textarea placeholder="Descreva em ordem as paradas que serão realizadas durante o trajeto..." {...field} /></FormControl>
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

    