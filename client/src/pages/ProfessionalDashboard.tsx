import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, DollarSign, Clock, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function ProfessionalDashboard() {
  const { user } = useAuth();
  const { data: profile } = trpc.professional.getMyProfile.useQuery();
  const { data: appointments } = trpc.professional.getMyAppointments.useQuery();
  const [serviceValue, setServiceValue] = useState("");
  const [serviceNotes, setServiceNotes] = useState("");

  const today = new Date().toDateString();
  const todayAppointments = appointments?.filter(apt => 
    new Date(apt.appointmentDate).toDateString() === today
  ) || [];

  const upcomingAppointments = appointments?.filter(apt => 
    new Date(apt.appointmentDate) > new Date() && apt.status !== "cancelled"
  ) || [];

  const handleRegisterService = () => {
    if (!serviceValue) {
      toast.error("Informe o valor cobrado");
      return;
    }
    toast.success("Serviço registrado com sucesso!");
    setServiceValue("");
    setServiceNotes("");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Minha Agenda</h1>
          <p className="text-muted-foreground">Gerencie seus agendamentos e serviços realizados</p>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Hoje</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{todayAppointments.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Próximos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{upcomingAppointments.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Mês</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{appointments?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge className="badge-active">Ativo</Badge>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="today">
          <TabsList>
            <TabsTrigger value="today">Hoje</TabsTrigger>
            <TabsTrigger value="upcoming">Próximos</TabsTrigger>
            <TabsTrigger value="register">Registrar Serviço</TabsTrigger>
          </TabsList>

          <TabsContent value="today">
            <Card>
              <CardHeader>
                <CardTitle>Agendamentos de Hoje</CardTitle>
                <CardDescription>{todayAppointments.length} agendamentos</CardDescription>
              </CardHeader>
              <CardContent>
                {todayAppointments.length > 0 ? (
                  <div className="space-y-3">
                    {todayAppointments.map(apt => (
                      <div key={apt.id} className="flex justify-between items-center p-4 border rounded">
                        <div className="flex items-center gap-3">
                          <Clock className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{new Date(apt.appointmentDate).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</div>
                            <div className="text-sm text-muted-foreground">Cliente #{apt.clientId}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={`badge-${apt.status}`}>{apt.status}</Badge>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm">Registrar</Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Registrar Serviço Realizado</DialogTitle>
                                <DialogDescription>Informe os detalhes do atendimento</DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div>
                                  <Label>Valor Cobrado (R$)</Label>
                                  <Input type="number" step="0.01" placeholder="0.00" value={serviceValue} onChange={(e) => setServiceValue(e.target.value)} />
                                </div>
                                <div>
                                  <Label>Observações</Label>
                                  <Input placeholder="Ex: desconto aplicado, fiado, etc" value={serviceNotes} onChange={(e) => setServiceNotes(e.target.value)} />
                                </div>
                                <Button onClick={handleRegisterService} className="w-full">Confirmar Registro</Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhum agendamento para hoje</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upcoming">
            <Card>
              <CardHeader>
                <CardTitle>Próximos Agendamentos</CardTitle>
                <CardDescription>{upcomingAppointments.length} agendamentos futuros</CardDescription>
              </CardHeader>
              <CardContent>
                {upcomingAppointments.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingAppointments.slice(0, 10).map(apt => (
                      <div key={apt.id} className="flex justify-between p-3 border rounded">
                        <div>
                          <div className="font-medium">{new Date(apt.appointmentDate).toLocaleDateString("pt-BR")}</div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(apt.appointmentDate).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} • Cliente #{apt.clientId}
                          </div>
                        </div>
                        <Badge className={`badge-${apt.status}`}>{apt.status}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhum agendamento futuro</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="register">
            <Card>
              <CardHeader>
                <CardTitle>Registrar Serviço Avulso</CardTitle>
                <CardDescription>Registre serviços realizados fora do sistema de agendamento</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label>Valor Cobrado (R$)</Label>
                    <Input type="number" step="0.01" placeholder="0.00" />
                  </div>
                  <div>
                    <Label>Descrição do Serviço</Label>
                    <Input placeholder="Ex: Corte + Barba" />
                  </div>
                  <div>
                    <Label>Observações</Label>
                    <Input placeholder="Ex: cliente sem agendamento prévio" />
                  </div>
                  <Button className="w-full">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Registrar Serviço
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
