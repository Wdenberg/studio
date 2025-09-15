
"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/contexts/data-context";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";
import type { Vehicle, Driver } from "@/lib/data";

const editVehicleSchema = z.object({
  model: z.string().min(1, "Modelo é obrigatório"),
  plate: z.string().min(1, "Placa é obrigatória"),
  status: z.enum(['Disponível', 'Em Uso', 'Em Manutenção']),
  driverId: z.string().optional().nullable(),
}).superRefine((data, ctx) => {
    if (data.status === 'Disponível' && data.driverId) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['driverId'],
            message: "Veículo 'Disponível' não pode ter um motorista. Remova a atribuição.",
        });
    }
     if (data.status === 'Em Uso' && !data.driverId) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['driverId'],
            message: "Veículo 'Em Uso' deve ter um motorista atribuído.",
        });
    }
});

type EditVehicleFormValues = z.infer<typeof editVehicleSchema>;

interface EditVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: Vehicle;
}

export function EditVehicleModal({ isOpen, onClose, vehicle }: EditVehicleModalProps) {
  const { drivers, updateVehicle, updateDriver } = useData();
  const { toast } = useToast();

  const form = useForm<EditVehicleFormValues>({
    resolver: zodResolver(editVehicleSchema),
  });
  
  const currentDriverId = form.watch('driverId');

  useEffect(() => {
    if (vehicle) {
      form.reset({
        model: vehicle.model,
        plate: vehicle.plate,
        status: vehicle.status,
        driverId: vehicle.driverId || null,
      });
    }
  }, [vehicle, form, isOpen]);
  
  // When status changes, adjust driverId if necessary
  useEffect(() => {
    const status = form.watch('status');
    if (status !== 'Em Uso') {
      form.setValue('driverId', null);
    }
  }, [form.watch('status'), form]);


  async function onSubmit(data: EditVehicleFormValues) {
    try {
      const updatedVehicle: Partial<Vehicle> = { ...data };

      await updateVehicle(vehicle.id, updatedVehicle);

      const oldDriverId = vehicle.driverId;
      const newDriverId = updatedVehicle.driverId;

      if (oldDriverId !== newDriverId) {
        if (oldDriverId) {
          await updateDriver(oldDriverId, { vehicleId: null });
        }
        if (newDriverId) {
          await updateDriver(newDriverId, { vehicleId: vehicle.id });
        }
      }

      toast({
        title: "Sucesso!",
        description: "Dados do veículo atualizados.",
      });
      onClose();
    } catch(error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar veículo",
        description: error.message || "Não foi possível atualizar os dados.",
      });
    }
  }

  const availableDrivers = useMemo(() => 
    // Only show drivers who are unassigned, or the driver currently assigned to THIS vehicle
    drivers.filter(d => !d.vehicleId || d.vehicleId === vehicle.id),
    [drivers, vehicle]
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Veículo</DialogTitle>
          <DialogDescription>
            Atualize as informações do veículo {vehicle.model} ({vehicle.plate}).
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="model" render={({ field }) => (
              <FormItem><FormLabel>Modelo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="plate" render={({ field }) => (
              <FormItem><FormLabel>Placa</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Disponível">Disponível</SelectItem>
                      <SelectItem value="Em Uso">Em Uso</SelectItem>
                      <SelectItem value="Em Manutenção">Em Manutenção</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="driverId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Motorista Atribuído</FormLabel>
                  <Select onValueChange={(value) => field.onChange(value || null)} value={field.value || ""} disabled={form.watch('status') !== 'Em Uso'}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Nenhum" /></SelectTrigger></FormControl>
                    <SelectContent>
                       <SelectItem value="">Nenhum</SelectItem>
                      {availableDrivers.map(d => (
                        <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.watch('status') !== 'Em Uso' && (
                    <FormDescription>Atribuição de motorista só é permitida para veículos 'Em Uso'.</FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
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

    