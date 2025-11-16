import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Scissors, UserCircle, Store } from "lucide-react";

export default function SelectUserType() {
  const [, setLocation] = useLocation();

  const userTypes = [
    {
      type: "salon_owner",
      title: "Dono de Salão",
      description: "Gerencie seu salão, profissionais e receba relatórios detalhados",
      icon: Store,
      color: "text-primary",
      path: "/register/salon-owner",
    },
    {
      type: "professional",
      title: "Profissional",
      description: "Gerencie sua agenda, serviços e atendimentos",
      icon: Scissors,
      color: "text-accent",
      path: "/register/professional",
    },
    {
      type: "client",
      title: "Cliente",
      description: "Agende serviços nos seus salões favoritos",
      icon: UserCircle,
      color: "text-secondary-foreground",
      path: "/register/client",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gradient">
            Bem-vindo à Plataforma
          </h1>
          <p className="text-xl text-muted-foreground">
            Selecione como você deseja usar a plataforma
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {userTypes.map((userType) => {
            const Icon = userType.icon;
            return (
              <Card
                key={userType.type}
                className="hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer border-2 hover:border-primary"
                onClick={() => setLocation(userType.path)}
              >
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                    <Icon className={`w-8 h-8 ${userType.color}`} />
                  </div>
                  <CardTitle className="text-2xl">{userType.title}</CardTitle>
                  <CardDescription className="text-base mt-2">
                    {userType.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline">
                    Continuar como {userType.title}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <p className="text-sm text-muted-foreground">
            Já possui uma conta?{" "}
            <a href="/" className="text-primary hover:underline font-medium">
              Fazer login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
