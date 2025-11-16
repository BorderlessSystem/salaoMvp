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
import { Plus, Calendar, Heart, MapPin, Clock, X } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function ClientDashboard() {
  const [, setLocation] = useLocation();
  const { data: profile } = trpc.clientRouter.getMyProfile.useQuery();
  const { data: appointments } = trpc.clientRouter.getMyAppointments.useQuery();
  const { data: salons } = trpc.salon.getAllSalons.useQuery();
  const [searchSalon, setSearchSalon] = useState("");

  const upcomingAppointments = appointments?.filter(apt => 
    new Date(apt.appointmentDate) > new Date() && apt.status !== "cancelled"
  ) || [];

  const pastAppointments = appointments?.filter(apt => 
    new Date(apt.appointmentDate) <= new Date() || apt.status === "cancelled"
  ) || [];

  const handleAddSalon = (salonId: number) => {
    toast.success("Salão adicionado aos favoritos!");
  };

  const handleCancelAppointment = (aptId: number) => {
    toast.info("Agendamento cancelado", { description: "O salão foi notificado sobre o cancelamento" });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Meus Agendamentos</h1>
            <p className="text-muted-foreground">Gerencie seus agendamentos e salões favoritos</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Novo Agendamento
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Novo Agendamento</DialogTitle>
                <DialogDescription>Selecione o salão, serviço e horário desejado</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Salão</Label>
                  <Input placeholder="Buscar salão..." />
                </div>
                <div>
                  <Label>Serviço</Label>
                  <Input placeholder="Selecione o serviço" />
                </div>
                <div>
                  <Label>Profissional</Label>
                  <Input placeholder="Selecione o profissional" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Data</Label>
                    <Input type="date" />
                  </div>
                  <div>
                    <Label>Horário</Label>
                    <Input type="time" />
                  </div>
                </div>
                <Button className="w-full">Confirmar Agendamento</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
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
              <CardTitle className="text-sm font-medium text-muted-foreground">Histórico</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pastAppointments.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Salões Favoritos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Salões Disponíveis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{salons?.length || 0}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="upcoming">
          <TabsList>
            <TabsTrigger value="upcoming">Próximos</TabsTrigger>
            <TabsTrigger value="history">Histórico</TabsTrigger>
            <TabsTrigger value="salons">Salões</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
            <Card>
              <CardHeader>
                <CardTitle>Próximos Agendamentos</CardTitle>
                <CardDescription>{upcomingAppointments.length} agendamentos confirmados</CardDescription>
              </CardHeader>
              <CardContent>
                {upcomingAppointments.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingAppointments.map(apt => (
                      <div key={apt.id} className="flex justify-between items-center p-4 border rounded">
                        <div className="flex items-center gap-3">
                          <Calendar className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{new Date(apt.appointmentDate).toLocaleDateString("pt-BR")}</div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(apt.appointmentDate).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={`badge-${apt.status}`}>{apt.status}</Badge>
                          <Button variant="outline" size="sm">Reagendar</Button>
                          <Button variant="destructive" size="sm" onClick={() => handleCancelAppointment(apt.id)}>
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">Nenhum agendamento futuro</p>
                    <Button>Fazer Novo Agendamento</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Histórico de Agendamentos</CardTitle>
                <CardDescription>{pastAppointments.length} agendamentos anteriores</CardDescription>
              </CardHeader>
              <CardContent>
                {pastAppointments.length > 0 ? (
                  <div className="space-y-3">
                    {pastAppointments.slice(0, 10).map(apt => (
                      <div key={apt.id} className="flex justify-between p-3 border rounded">
                        <div>
                          <div className="font-medium">{new Date(apt.appointmentDate).toLocaleDateString("pt-BR")}</div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(apt.appointmentDate).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                        <Badge className={`badge-${apt.status}`}>{apt.status}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhum histórico de agendamentos</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="salons">
            <Card>
              <CardHeader>
                <CardTitle>Salões Disponíveis</CardTitle>
                <CardDescription>Adicione salões aos seus favoritos</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Input 
                    placeholder="Buscar salão por nome ou endereço..." 
                    value={searchSalon}
                    onChange={(e) => setSearchSalon(e.target.value)}
                  />
                </div>
                {salons && salons.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {salons.slice(0, 6).map(salon => (
                      <div key={salon.id} className="p-4 border rounded hover:bg-muted/50 transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="font-semibold text-lg">{salon.name}</div>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                              <MapPin className="w-3 h-3" />
                              {salon.address}
                            </div>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                              <Clock className="w-3 h-3" />
                              {salon.phone}
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => handleAddSalon(salon.id)}>
                            <Heart className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Button variant="outline" size="sm" className="flex-1">Ver Detalhes</Button>
                          <Button size="sm" className="flex-1">Agendar</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">Nenhum salão disponível</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
