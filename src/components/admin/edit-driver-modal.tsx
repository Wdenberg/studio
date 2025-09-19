
"use client";

import { useEffect, useMemo, useState } from "react";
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
import Image from "next/image";

const editDriverSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  matricula: z.string().min(1, "Matrícula é obrigatória"),
  email: z.string().email("E-mail inválido"),
  phone: z.string().min(1, "Telefone é obrigatório"),
  vehicleId: z.string().optional().nullable(),
  password: z.string().min(6, "A nova senha deve ter no mínimo 6 caracteres").optional().or(z.literal('')),
  photo: z.any().optional(),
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
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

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
        vehicleId: driver.vehicleId || null,
        password: "",
        photo: null,
      });
      setPhotoPreview(driver.photoURL || null);
    }
  }, [driver, form, isOpen]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoPreview(URL.createObjectURL(file));
      form.setValue("photo", file);
    }
  };

  const availableVehicles = useMemo(() => {
    return vehicles.filter(v => 
        (v.status === 'Disponível' && !v.driverId) || v.id === driver.vehicleId
    );
  }, [vehicles, driver]);

  async function onSubmit(data: EditDriverFormValues) {
    try {
      const { password, photo, ...driverData } = data;
      const updatedData: Partial<Driver> = {
          ...driverData,
          vehicleId: data.vehicleId || null
      };

      await updateDriver(driver.id, updatedData, password || undefined, photo);
        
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
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) {
            form.reset();
            setPhotoPreview(null);
        }
        onClose();
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Dados do Motorista</DialogTitle>
          <DialogDescription>
            Atualize as informações de {driver.name}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
             <FormField
              control={form.control}
              name="photo"
              render={({ field }) => (
                <FormItem className="flex flex-col items-center">
                  <FormLabel>Foto de Perfil</FormLabel>
                   <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                      {photoPreview ? (
                        <Image src={photoPreview} alt="Preview" width={96} height={96} className="object-cover" />
                      ) : (
                        <span className="text-xs text-muted-foreground">Sem Foto</span>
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
                  <FormDescription>Selecione uma nova imagem para alterar a atual.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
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
                  <Select onValueChange={field.onChange} value={field.value || ""} >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Nenhum" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="" disabled>Nenhum</SelectItem>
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
