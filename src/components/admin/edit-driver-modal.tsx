
"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/contexts/data-context";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";
import type { Driver } from "@/lib/data";

const editDriverSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  matricula: z.string().min(1, "Matrícula é obrigatória"),
  email: z.string().email("E-mail inválido"),
  phone: z.string().min(1, "Telefone é obrigatório"),
  vehicleId: z.string().optional(),
  password: z.string().min(6, "A nova senha deve ter no mínimo 6 caracteres").optional().or(z.literal('')),
});

type EditDriverFormValues = z.infer<typeof editDriverSchema>;

interface EditDriverModalProps {
  isOpen: boolean;
  onClose: () => void;
  driver: Driver;
}

export function EditDriverModal({ isOpen, onClose, driver }: EditDriverModalProps) {
  const { vehicles, updateDriver } = useData();
  const { toast } = useToast();

  const form = useForm<EditDriverFormValues>({
    resolver: zodResolver(editDriverSchema),
  });

  useEffect(() => {
    if (driver) {
      form.reset({
        name: driver.name,
        matricula: driver.matricula,
        email: driver.email || "",
        phone: driver.phone,
        vehicleId: driver.vehicleId || "",
        password: "",
      });
    }
  }, [driver, form, isOpen]);

  const availableVehicles = useMemo(() => {
    return vehicles.filter(v => 
        (v.status === 'Disponível' && !v.driverId) || v.id === driver.vehicleId
    );
  }, [vehicles, driver]);

  async function onSubmit(data: EditDriverFormValues) {
    try {
      const { password, ...driverData } = data;
      const updatedData: Partial<Driver> = {
          ...driverData,
          vehicleId: data.vehicleId || null
      };

      await updateDriver(driver.id, updatedData, password || undefined);
        
      toast({
        title: "Sucesso!",
        description: "Dados do motorista atualizados.",
      });
      onClose();
    } catch(error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar motorista",
        description: error.message || "Não foi possível atualizar os dados. Verifique o e-mail e tente novamente.",
      });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Dados do Motorista</DialogTitle>
          <DialogDescription>
            Atualize as informações de {driver.name}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem><FormLabel>Nome</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="matricula" render={({ field }) => (
              <FormItem><FormLabel>Matrícula</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem><FormLabel>Telefone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
             <FormField
              control={form.control}
              name="vehicleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Veículo</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Atribuir um veículo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="">Nenhum</SelectItem>
                      {availableVehicles.map(v => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.model} ({v.plate})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField control={form.control} name="password" render={({ field }) => (
              <FormItem>
                  <FormLabel>Nova Senha</FormLabel>
                  <FormControl><Input type="password" {...field} placeholder="Deixe em branco para não alterar" /></FormControl>
                  <FormDescription>Preencha apenas se desejar alterar a senha atual.</FormDescription>
                  <FormMessage />
              </FormItem>
            )} />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
              <Button type="submit"><Save className="mr-2 h-4 w-4" />Salvar Alterações</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
