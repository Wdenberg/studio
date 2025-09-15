
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/contexts/data-context";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle } from "lucide-react";
import type { Vehicle } from "@/lib/data";

const addVehicleSchema = z.object({
  model: z.string().min(1, "Modelo é obrigatório"),
  plate: z.string().min(1, "Placa é obrigatória"),
  status: z.enum(['Disponível', 'Em Manutenção']),
});

type AddVehicleFormValues = z.infer<typeof addVehicleSchema>;

interface AddVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddVehicleModal({ isOpen, onClose }: AddVehicleModalProps) {
  const { addVehicle } = useData();
  const { toast } = useToast();

  const form = useForm<AddVehicleFormValues>({
    resolver: zodResolver(addVehicleSchema),
    defaultValues: {
      model: "",
      plate: "",
      status: "Disponível",
    },
  });

  async function onSubmit(data: AddVehicleFormValues) {
    const newVehicleData: Omit<Vehicle, 'id'> = {
      ...data,
      driverId: null,
    };
    
    try {
      await addVehicle(newVehicleData);
      toast({
        title: "Sucesso!",
        description: "Novo veículo adicionado à frota.",
      });
      form.reset();
      onClose();
    } catch(error: any) {
       toast({
        variant: "destructive",
        title: "Erro ao adicionar veículo",
        description: error.message || "Não foi possível adicionar o veículo.",
      });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Veículo</DialogTitle>
          <DialogDescription>
            Preencha os dados do novo veículo para adicioná-lo à frota.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="model" render={({ field }) => (
              <FormItem><FormLabel>Modelo</FormLabel><FormControl><Input {...field} placeholder="Ex: Toyota Corolla" /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="plate" render={({ field }) => (
              <FormItem><FormLabel>Placa</FormLabel><FormControl><Input {...field} placeholder="Ex: ABC-1234" /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status Inicial</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Disponível">Disponível</SelectItem>
                      <SelectItem value="Em Manutenção">Em Manutenção</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
              <Button type="submit"><PlusCircle className="mr-2 h-4 w-4" />Adicionar Veículo</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
