"use client";

import type { Control, UseFieldArrayRemove, FieldErrors } from "react-hook-form";
import { useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { User, Trash2 } from "lucide-react";
import type { TransportRequestFormValues } from "@/lib/schemas";

interface PassengerFieldsProps {
  control: Control<TransportRequestFormValues>;
  errors: FieldErrors<TransportRequestFormValues>;
}

export function PassengerFields({ control, errors }: PassengerFieldsProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "passageiros",
  });

  const addNewPassenger = () => {
    if (fields.length < 15) {
      append({ nome: "", telefone: "", cargo: "", cpf: "" });
    }
  };

  return (
    <div>
      {fields.map((field, index) => (
        <Card key={field.id} className="mb-4 fade-in bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-md font-medium flex items-center gap-2">
              <User className="text-primary" />
              Passageiro {index + 1}
            </CardTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-destructive hover:bg-destructive/10"
              onClick={() => remove(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={control}
                name={`passageiros.${index}.nome`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Completo *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Nome do passageiro" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name={`passageiros.${index}.telefone`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefone *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="(81) 99999-9999" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name={`passageiros.${index}.cargo`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cargo *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Cargo do passageiro" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name={`passageiros.${index}.cpf`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CPF *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="000.000.000-00" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>
      ))}
       <Button
        type="button"
        variant="outline"
        onClick={addNewPassenger}
        disabled={fields.length >= 15}
        className="mt-2"
      >
        Adicionar Passageiro
      </Button>
    </div>
  );
}
