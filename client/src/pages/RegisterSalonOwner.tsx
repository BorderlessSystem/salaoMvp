import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";

export default function RegisterSalonOwner() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    salonName: "",
    address: "",
    phone: "",
    maxCltProfessionals: 0,
    maxMeiProfessionals: 0,
    planType: "annual" as "annual" | "monthly",
    installments: 1,
  });

  const completeRegistration = trpc.auth.completeRegistration.useMutation({
    onSuccess: (data) => {
      toast.success("Cadastro concluído com sucesso!");
      toast.info(`Código do salão: ${data.code}`, {
        duration: 10000,
        description: "Compartilhe este código com seus profissionais para que eles possam se cadastrar",
      });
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
    
    if (!formData.salonName || !formData.address || !formData.phone) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    if (formData.maxCltProfessionals === 0 && formData.maxMeiProfessionals === 0) {
      toast.error("Informe pelo menos um profissional (CLT ou MEI)");
      return;
    }

    completeRegistration.mutate({
      role: "salon_owner",
      ...formData,
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  const annualPrice = 1500;
  const monthlyPrice = 200;
  const totalPrice = formData.planType === "annual" ? annualPrice : monthlyPrice * formData.installments;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background py-12 px-4">
      <div className="max-w-3xl mx-auto">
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
            <CardTitle className="text-3xl">Cadastro de Dono de Salão</CardTitle>
            <CardDescription>
              Preencha os dados do seu salão para começar a usar a plataforma
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="salonName">Nome do Salão *</Label>
                  <Input
                    id="salonName"
                    value={formData.salonName}
                    onChange={(e) => setFormData({ ...formData, salonName: e.target.value })}
                    placeholder="Ex: Salão Beleza Total"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="address">Endereço Completo *</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Rua, número, bairro, cidade, estado"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Telefone com DDD *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(11) 98765-4321"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="maxCltProfessionals">Profissionais CLT</Label>
                    <Input
                      id="maxCltProfessionals"
                      type="number"
                      min="0"
                      value={formData.maxCltProfessionals}
                      onChange={(e) => setFormData({ ...formData, maxCltProfessionals: parseInt(e.target.value) || 0 })}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Profissionais registrados (CLT)
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="maxMeiProfessionals">Profissionais MEI</Label>
                    <Input
                      id="maxMeiProfessionals"
                      type="number"
                      min="0"
                      value={formData.maxMeiProfessionals}
                      onChange={(e) => setFormData({ ...formData, maxMeiProfessionals: parseInt(e.target.value) || 0 })}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Profissionais terceirizados (MEI)
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Plano de Assinatura *</Label>
                  <RadioGroup
                    value={formData.planType}
                    onValueChange={(value) => setFormData({ ...formData, planType: value as "annual" | "monthly" })}
                  >
                    <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value="annual" id="annual" />
                      <Label htmlFor="annual" className="flex-1 cursor-pointer">
                        <div className="font-semibold">Anual à vista</div>
                        <div className="text-sm text-muted-foreground">
                          R$ {annualPrice.toFixed(2)} por ano
                        </div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value="monthly" id="monthly" />
                      <Label htmlFor="monthly" className="flex-1 cursor-pointer">
                        <div className="font-semibold">Mensal parcelado</div>
                        <div className="text-sm text-muted-foreground">
                          R$ {monthlyPrice.toFixed(2)} por mês (até 12x)
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>

                  {formData.planType === "monthly" && (
                    <div>
                      <Label htmlFor="installments">Número de Parcelas</Label>
                      <Input
                        id="installments"
                        type="number"
                        min="1"
                        max="12"
                        value={formData.installments}
                        onChange={(e) => setFormData({ ...formData, installments: parseInt(e.target.value) || 1 })}
                      />
                    </div>
                  )}
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Total:</span>
                    <span className="text-2xl font-bold text-primary">
                      R$ {totalPrice.toFixed(2)}
                    </span>
                  </div>
                  {formData.planType === "monthly" && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {formData.installments}x de R$ {monthlyPrice.toFixed(2)}
                    </p>
                  )}
                </div>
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
                Concluir Cadastro e Prosseguir para Pagamento
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Ao continuar, você concorda com nossos termos de serviço e política de privacidade
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
