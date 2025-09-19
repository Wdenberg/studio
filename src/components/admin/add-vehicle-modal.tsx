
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
import { useState } from "react";
import Image from "next/image";

const addVehicleSchema = z.object({
  model: z.string().min(1, "Modelo é obrigatório"),
  plate: z.string().min(1, "Placa é obrigatória"),
  status: z.enum(['Disponível', 'Em Manutenção']),
  photo: z.any().optional(),
});

type AddVehicleFormValues = z.infer<typeof addVehicleSchema>;

interface AddVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddVehicleModal({ isOpen, onClose }: AddVehicleModalProps) {
  const { addVehicle } = useData();
  const { toast } = useToast();
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const form = useForm<AddVehicleFormValues>({
    resolver: zodResolver(addVehicleSchema),
    defaultValues: {
      model: "",
      plate: "",
      status: "Disponível",
      photo: null,
    },
  });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoPreview(URL.createObjectURL(file));
      form.setValue("photo", file);
    }
  };

  async function onSubmit(data: AddVehicleFormValues) {
    const { photo, ...vehicleData } = data;
    const newVehicleData: Omit<Vehicle, 'id'> = {
      ...vehicleData,
      driverId: null,
    };
    
    try {
      await addVehicle(newVehicleData, photo);
      toast({
        title: "Sucesso!",
        description: "Novo veículo adicionado à frota.",
      });
      form.reset();
      setPhotoPreview(null);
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
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) {
            form.reset();
            setPhotoPreview(null);
        }
        onClose();
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Veículo</DialogTitle>
          <DialogDescription>
            Preencha os dados do novo veículo para adicioná-lo à frota.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
             <FormField
              control={form.control}
              name="photo"
              render={({ field }) => (
                <FormItem className="flex flex-col items-center">
                  <FormLabel>Foto do Veículo</FormLabel>
                   <div className="w-full h-40 rounded-md bg-muted flex items-center justify-center overflow-hidden relative">
                      {photoPreview ? (
                        <Image src={photoPreview} alt="Preview" layout="fill" className="object-cover" />
                      ) : (
                        <span className="text-xs text-muted-foreground">Preview</span>
                      )}
                    </div>
                  <FormControl>
                    <Input 
                      type="file" 
                      accept="image/*" 
                      className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90" 
                      onChange={handlePhotoChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
