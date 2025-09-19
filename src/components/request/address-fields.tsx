
"use client";

import type { Control, UseFormSetValue, FieldErrors, UseFormClearErrors, Path } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";
import { IMaskInput } from "react-imask";
import type { TransportRequestFormValues } from "@/lib/schemas";

type AddressFieldName = "origem" | "destino" | `paradas.${number}`;

interface AddressFieldsProps {
  control: Control<TransportRequestFormValues>;
  setValue: UseFormSetValue<TransportRequestFormValues>;
  errors: FieldErrors<TransportRequestFormValues>;
  clearErrors: UseFormClearErrors<TransportRequestFormValues>;
  fieldName: AddressFieldName;
  title: string;
}

export function AddressFields({ control, setValue, errors, clearErrors, fieldName, title }: AddressFieldsProps) {
  const { toast } = useToast();

  const getCepValue = (cep: string) => {
    const cepPath = `${fieldName}.cep` as Path<TransportRequestFormValues>;
    setValue(cepPath, cep); // Keep masked value in form state for display
    handleCepSearch(cep);
  };
  
  const handleCepSearch = async (cep: string) => {
    const cleanedCep = cep.replace(/\D/g, "");
    if (cleanedCep.length !== 8) {
        if(cleanedCep.length > 0) {
            toast({ variant: "destructive", title: "CEP inválido", description: "O CEP deve conter 8 dígitos." });
        }
      return;
    }
    clearErrors(`${fieldName}.cep` as Path<TransportRequestFormValues>);

    try {
      const response = await axios.get(`https://viacep.com.br/ws/${cleanedCep}/json/`);
      const { data } = response;

      if (data.erro) {
        toast({ variant: "destructive", title: "CEP não encontrado" });
        return;
      }
      
      setValue(`${fieldName}.logradouro` as Path<TransportRequestFormValues>, data.logradouro);
      setValue(`${fieldName}.bairro` as Path<TransportRequestFormValues>, data.bairro);
      setValue(`${fieldName}.cidade` as Path<TransportRequestFormValues>, data.localidade);
      setValue(`${fieldName}.uf` as Path<TransportRequestFormValues>, data.uf);
      
      clearErrors(`${fieldName}.logradouro` as Path<TransportRequestFormValues>);
      clearErrors(`${fieldName}.bairro` as Path<TransportRequestFormValues>);
      clearErrors(`${fieldName}.cidade` as Path<TransportRequestFormValues>);

    } catch (error) {
      toast({ variant: "destructive", title: "Erro ao buscar CEP", description: "Não foi possível consultar o CEP. Tente novamente." });
    }
  };
  
  const getNestedError = (path: string) => {
      const parts = path.split('.');
      let currentError: any = errors;
      for (const part of parts) {
          if (currentError && part in currentError) {
              currentError = currentError[part];
          } else {
              return undefined;
          }
      }
      return currentError;
  }

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <h3 className="font-medium text-lg">{title}</h3>
       <Controller
            control={control}
            name={`${fieldName}.cep` as Path<TransportRequestFormValues>}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>CEP *</FormLabel>
                    <div className="flex gap-2">
                        <FormControl>
                            <IMaskInput
                                {...field}
                                mask="00000-000"
                                unmask={false} // Keep mask
                                value={field.value || ''}
                                onAccept={(value) => getCepValue(String(value))}
                                placeholder="00000-000"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                            />
                        </FormControl>
                        <Button type="button" onClick={() => handleCepSearch(field.value || '')}><Search className="mr-2 h-4 w-4" />Buscar</Button>
                    </div>
                     <FormMessage>{getNestedError(`${fieldName}.cep`)?.message}</FormMessage>
                </FormItem>
            )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={control}
                name={`${fieldName}.logradouro` as Path<TransportRequestFormValues>}
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Logradouro *</FormLabel>
                    <FormControl><Input {...field} placeholder="Rua, Avenida, etc." /></FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
            <FormField
                control={control}
                name={`${fieldName}.numero` as Path<TransportRequestFormValues>}
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Número *</FormLabel>
                    <FormControl><Input {...field} placeholder="Ex: 123" /></FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
             <FormField
                control={control}
                name={`${fieldName}.complemento` as Path<TransportRequestFormValues>}
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Complemento</FormLabel>
                    <FormControl><Input {...field} placeholder="Apto, Bloco, etc." /></FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
            <FormField
                control={control}
                name={`${fieldName}.bairro` as Path<TransportRequestFormValues>}
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Bairro *</FormLabel>
                    <FormControl><Input {...field} placeholder="Bairro" /></FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
             <FormField
                control={control}
                name={`${fieldName}.cidade` as Path<TransportRequestFormValues>}
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Cidade *</FormLabel>
                    <FormControl><Input {...field} placeholder="Cidade" /></FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
             <FormField
                control={control}
                name={`${fieldName}.uf` as Path<TransportRequestFormValues>}
                render={({ field }) => (
                <FormItem>
                    <FormLabel>UF *</FormLabel>
                    <FormControl><Input {...field} placeholder="UF" /></FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
        </div>
    </div>
  );
}

