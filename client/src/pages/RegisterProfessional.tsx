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

export default function RegisterProfessional() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    salonCode: "",
    professionalType: "clt" as "clt" | "mei",
    cpf: "",
    cnpjMei: "",
    phone: "",
  });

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
    
    if (!formData.salonCode || !formData.cpf || !formData.phone) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    if (formData.professionalType === "mei" && !formData.cnpjMei) {
      toast.error("CNPJ MEI é obrigatório para profissionais MEI");
      return;
    }

    // Basic CPF validation (11 digits)
    const cpfClean = formData.cpf.replace(/\D/g, "");
    if (cpfClean.length !== 11) {
      toast.error("CPF inválido. Digite 11 dígitos.");
      return;
    }

    // Basic CNPJ validation if MEI (14 digits)
    if (formData.professionalType === "mei") {
      const cnpjClean = formData.cnpjMei.replace(/\D/g, "");
      if (cnpjClean.length !== 14) {
        toast.error("CNPJ MEI inválido. Digite 14 dígitos.");
        return;
      }
    }

    completeRegistration.mutate({
      role: "professional",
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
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
            <CardTitle className="text-3xl">Cadastro de Profissional</CardTitle>
            <CardDescription>
              Use o código fornecido pelo dono do salão para se cadastrar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="salonCode">Código do Salão *</Label>
                  <Input
                    id="salonCode"
                    value={formData.salonCode}
                    onChange={(e) => setFormData({ ...formData, salonCode: e.target.value.toUpperCase() })}
                    placeholder="SALON-XXX-XXXXXXXX"
                    required
                    className="font-mono"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Código único fornecido pelo dono do salão
                  </p>
                </div>

                <div className="space-y-3">
                  <Label>Tipo de Profissional *</Label>
                  <RadioGroup
                    value={formData.professionalType}
                    onValueChange={(value) => setFormData({ ...formData, professionalType: value as "clt" | "mei" })}
                  >
                    <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value="clt" id="clt" />
                      <Label htmlFor="clt" className="flex-1 cursor-pointer">
                        <div className="font-semibold">Registrado (CLT)</div>
                        <div className="text-sm text-muted-foreground">
                          Profissional com carteira assinada
                        </div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value="mei" id="mei" />
                      <Label htmlFor="mei" className="flex-1 cursor-pointer">
                        <div className="font-semibold">Terceirizado (MEI)</div>
                        <div className="text-sm text-muted-foreground">
                          Profissional autônomo com CNPJ MEI
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="cpf">CPF *</Label>
                  <Input
                    id="cpf"
                    value={formData.cpf}
                    onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                    placeholder="000.000.000-00"
                    required
                  />
                </div>

                {formData.professionalType === "mei" && (
                  <div>
                    <Label htmlFor="cnpjMei">CNPJ MEI *</Label>
                    <Input
                      id="cnpjMei"
                      value={formData.cnpjMei}
                      onChange={(e) => setFormData({ ...formData, cnpjMei: e.target.value })}
                      placeholder="00.000.000/0000-00"
                      required
                    />
                  </div>
                )}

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
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  <strong>Importante:</strong> Certifique-se de que o código do salão está correto e que ainda há vagas disponíveis para o tipo de profissional selecionado.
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
