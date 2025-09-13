
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/contexts/auth-context";
import { Lock, LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const LoginSchema = z.object({
  email: z.string().email({ message: "E-mail inválido." }),
  password: z.string().min(1, { message: "Senha é obrigatória." }),
});

type LoginFormValues = z.infer<typeof LoginSchema>;

export function AdminLogin() {
  const { loginAdmin } = useAuth();
  const { toast } = useToast();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "admin@getra.pe.gov.br",
      password: "",
    },
  });

  async function onSubmit(data: LoginFormValues) {
    const success = await loginAdmin(data.email, data.password);
    if (!success) {
      toast({
        variant: "destructive",
        title: "Falha no Login",
        description: "E-mail ou senha inválidos. Tente novamente.",
      });
    }
  }

  return (
    <div className="flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
        <CardHeader className="text-center">
            <CardTitle className="text-2xl flex items-center justify-center gap-2">
                <Lock className="h-6 w-6" />
                Login Administrativo
            </CardTitle>
            <CardDescription>Acesse o painel para gerenciar as solicitações.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                        <Input type="email" placeholder="admin@getra.pe.gov.br" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <Button type="submit" className="w-full">
                    <LogIn className="mr-2 h-4 w-4" />
                    Entrar
                </Button>
            </form>
            </Form>
        </CardContent>
        </Card>
    </div>
  );
}
