import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Store, Users, Copy, Plus, FileText, DollarSign, TrendingUp, Download } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function SalonOwnerDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [incrementClt, setIncrementClt] = useState(0);
  const [incrementMei, setIncrementMei] = useState(0);
  
  const { data: salons } = trpc.salon.getMySalons.useQuery();
  const salon = salons?.[0];
  
  const { data: codes } = trpc.salon.getCodes.useQuery(
    { salonId: salon?.id || 0 },
    { enabled: !!salon }
  );
  
  const { data: professionals } = trpc.salon.getProfessionals.useQuery(
    { salonId: salon?.id || 0 },
    { enabled: !!salon }
  );

  const { data: payments } = trpc.payment.getMyPayments.useQuery(undefined, { enabled: !!salon });

  if (!salon) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto text-center py-12">
          <Store className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-2xl font-bold mb-2">Nenhum salão encontrado</h2>
          <p className="text-muted-foreground mb-6">Complete seu cadastro para criar seu salão</p>
          <Button onClick={() => setLocation("/register/salon-owner")}>Criar Salão</Button>
        </div>
      </DashboardLayout>
    );
  }

  const activeCode = codes?.find(c => c.isActive && !c.isIncrement);
  const activeProfessionals = professionals?.filter(p => p.isActive) || [];
  
  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Código copiado!");
  };

  const handleGenerateReport = (type: string) => {
    toast.info(`Gerando relatório ${type}...`, { description: "Esta funcionalidade será implementada em breve" });
  };

  const handleRequestIncrement = () => {
    if (incrementClt === 0 && incrementMei === 0) {
      toast.error("Informe pelo menos um profissional para incrementar");
      return;
    }
    const annualCost = 1500;
    const incrementCost = (annualCost * 0.15);
    toast.info(`Incremento solicitado!`, {
      description: `Custo adicional: R$ ${incrementCost.toFixed(2)} (15% sobre valor anual)`
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{salon.name}</h1>
          <p className="text-muted-foreground">{salon.address}</p>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Profissionais CLT</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{salon.currentCltProfessionals} / {salon.maxCltProfessionals}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Profissionais MEI</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{salon.currentMeiProfessionals} / {salon.maxMeiProfessionals}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Ativos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeProfessionals.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Status Pagamento</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge className="badge-active">Em Dia</Badge>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="professionals">Profissionais</TabsTrigger>
            <TabsTrigger value="reports">Relatórios</TabsTrigger>
            <TabsTrigger value="payment">Pagamentos</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Código de Cadastro</CardTitle>
                  <CardDescription>Compartilhe com seus profissionais</CardDescription>
                </CardHeader>
                <CardContent>
                  {activeCode ? (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <code className="flex-1 bg-muted px-3 py-2 rounded font-mono">{activeCode.code}</code>
                        <Button size="icon" variant="outline" onClick={() => copyCode(activeCode.code)}>
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <div>Vagas CLT: {activeCode.usedCltSlots} / {activeCode.maxCltSlots}</div>
                        <div>Vagas MEI: {activeCode.usedMeiSlots} / {activeCode.maxMeiSlots}</div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Nenhum código ativo</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Solicitar Incremento</CardTitle>
                  <CardDescription>Adicione mais profissionais (custo adicional de 15%)</CardDescription>
                </CardHeader>
                <CardContent>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Incrementar Profissionais
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Incrementar Profissionais</DialogTitle>
                        <DialogDescription>Custo adicional de 15% sobre o valor anual (R$ 225,00)</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Profissionais CLT</Label>
                          <Input type="number" min="0" value={incrementClt} onChange={(e) => setIncrementClt(parseInt(e.target.value) || 0)} />
                        </div>
                        <div>
                          <Label>Profissionais MEI</Label>
                          <Input type="number" min="0" value={incrementMei} onChange={(e) => setIncrementMei(parseInt(e.target.value) || 0)} />
                        </div>
                        <Button onClick={handleRequestIncrement} className="w-full">Solicitar Incremento</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="professionals">
            <Card>
              <CardHeader>
                <CardTitle>Profissionais Ativos</CardTitle>
                <CardDescription>{activeProfessionals.length} profissionais cadastrados</CardDescription>
              </CardHeader>
              <CardContent>
                {activeProfessionals.length > 0 ? (
                  <div className="space-y-3">
                    {activeProfessionals.map(prof => (
                      <div key={prof.id} className="flex justify-between p-3 border rounded">
                        <div>
                          <div className="font-medium">Profissional #{prof.id}</div>
                          <div className="text-sm text-muted-foreground">{prof.professionalType.toUpperCase()} • {prof.phone}</div>
                        </div>
                        <Badge className="badge-active">Ativo</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhum profissional cadastrado</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>Relatórios</CardTitle>
                <CardDescription>Gere relatórios detalhados do seu salão</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={() => handleGenerateReport("diário")}>
                  <FileText className="w-4 h-4 mr-2" />
                  Relatório Diário
                  <Download className="w-4 h-4 ml-auto" />
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => handleGenerateReport("semanal")}>
                  <FileText className="w-4 h-4 mr-2" />
                  Relatório Semanal
                  <Download className="w-4 h-4 ml-auto" />
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => handleGenerateReport("mensal")}>
                  <FileText className="w-4 h-4 mr-2" />
                  Relatório Mensal
                  <Download className="w-4 h-4 ml-auto" />
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => handleGenerateReport("anual")}>
                  <FileText className="w-4 h-4 mr-2" />
                  Relatório Anual
                  <Download className="w-4 h-4 ml-auto" />
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payment">
            <Card>
              <CardHeader>
                <CardTitle>Histórico de Pagamentos</CardTitle>
                <CardDescription>Status de pagamento e incrementos</CardDescription>
              </CardHeader>
              <CardContent>
                {payments && payments.length > 0 ? (
                  <div className="space-y-3">
                    {payments.map(payment => (
                      <div key={payment.id} className="flex justify-between p-3 border rounded">
                        <div>
                          <div className="font-medium">R$ {(payment.amountCents / 100).toFixed(2)}</div>
                          <div className="text-sm text-muted-foreground">{new Date(payment.createdAt).toLocaleDateString("pt-BR")}</div>
                        </div>
                        <Badge className={`badge-${payment.status}`}>{payment.status}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhum pagamento registrado</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}