import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";

export default function RegisterClient() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [phone, setPhone] = useState("");

  const completeRegistration = trpc.auth.completeRegistration.useMutation({
    onSuccess: () => {
      toast.success("Cadastro concluído com sucesso!");
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast.error("Erro ao completar cadastro", {
        description: error.message,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!phone) {
      toast.error("Preencha o telefone");
      return;
    }

    completeRegistration.mutate({
      role: "client",
      phone,
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background py-12 px-4">
      <div className="max-w-xl mx-auto">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => setLocation("/select-user-type")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Cadastro de Cliente</CardTitle>
            <CardDescription>
              Complete seu cadastro para começar a agendar serviços
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Nome Completo</Label>
                  <Input
                    id="name"
                    value={user.name || ""}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Nome obtido do seu login
                  </p>
                </div>

                <div>
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    value={user.email || ""}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    E-mail obtido do seu login
                  </p>
                </div>

                <div>
                  <Label htmlFor="phone">Telefone com DDD *</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 98765-4321"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Será usado para confirmações e lembretes
                  </p>
                </div>
              </div>

              <div className="bg-green-50 dark:bg-green-950/30 p-4 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm text-green-900 dark:text-green-100">
                  <strong>Pronto para começar!</strong> Após concluir o cadastro, você poderá adicionar seus salões favoritos e agendar serviços.
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={completeRegistration.isPending}
              >
                {completeRegistration.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Concluir Cadastro
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
