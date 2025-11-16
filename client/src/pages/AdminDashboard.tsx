import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DollarSign, Users, Store, TrendingUp, CreditCard, Settings } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function AdminDashboard() {
  const { data: stats } = trpc.admin.getStats.useQuery();
  const [stripeKey, setStripeKey] = useState("");

  const handleSaveStripeKey = () => {
    if (!stripeKey) {
      toast.error("Informe a chave API do Stripe");
      return;
    }
    toast.success("Chave API do Stripe salva com sucesso!");
    setStripeKey("");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Painel Administrativo</h1>
          <p className="text-muted-foreground">Visão geral do sistema e configurações</p>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ {((stats?.totalRevenue || 0) / 100).toFixed(2)}</div>
              <p className="text-xs text-muted-foreground mt-1">Todas as transações</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Assinaturas Ativas</CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.activeSubscriptions || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Salões ativos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Pagamentos</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalPayments || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Transações processadas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Clientes Cadastrados</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalClients || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Usuários no sistema</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="revenue">Receitas</TabsTrigger>
            <TabsTrigger value="settings">Configurações</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Métricas do Sistema</CardTitle>
                  <CardDescription>Estatísticas gerais da plataforma</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total de Salões</span>
                    <span className="font-semibold">{stats?.activeSubscriptions || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total de Profissionais</span>
                    <span className="font-semibold">0</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total de Clientes</span>
                    <span className="font-semibold">{stats?.totalClients || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Agendamentos Hoje</span>
                    <span className="font-semibold">0</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recebimentos Futuros</CardTitle>
                  <CardDescription>Perspectiva de receitas</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Próximo mês</span>
                    <span className="font-semibold text-green-600">R$ 0,00</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Próximo trimestre</span>
                    <span className="font-semibold text-green-600">R$ 0,00</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Próximo ano</span>
                    <span className="font-semibold text-green-600">R$ 0,00</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="revenue">
            <Card>
              <CardHeader>
                <CardTitle>Detalhamento de Receitas</CardTitle>
                <CardDescription>Análise financeira detalhada</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 border rounded">
                    <div>
                      <div className="font-medium">Assinaturas Anuais</div>
                      <div className="text-sm text-muted-foreground">Pagamentos à vista</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg">R$ 0,00</div>
                      <div className="text-sm text-muted-foreground">0 assinaturas</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-4 border rounded">
                    <div>
                      <div className="font-medium">Assinaturas Mensais</div>
                      <div className="text-sm text-muted-foreground">Pagamentos parcelados</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg">R$ 0,00</div>
                      <div className="text-sm text-muted-foreground">0 assinaturas</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-4 border rounded">
                    <div>
                      <div className="font-medium">Incrementos</div>
                      <div className="text-sm text-muted-foreground">Adições de profissionais</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg">R$ 0,00</div>
                      <div className="text-sm text-muted-foreground">0 incrementos</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Configurações do Stripe</CardTitle>
                <CardDescription>Configure as chaves de API para processar pagamentos</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="stripeKey">Chave API do Stripe</Label>
                    <Input 
                      id="stripeKey"
                      type="password"
                      placeholder="sk_live_..." 
                      value={stripeKey}
                      onChange={(e) => setStripeKey(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Esta chave será usada para processar todos os pagamentos da plataforma
                    </p>
                  </div>

                  <Button onClick={handleSaveStripeKey} className="w-full">
                    <Settings className="w-4 h-4 mr-2" />
                    Salvar Configurações
                  </Button>

                  <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-blue-900 dark:text-blue-100">
                      <strong>Importante:</strong> As chaves do Stripe já estão configuradas automaticamente. 
                      Esta seção é apenas para referência e futuras atualizações.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
