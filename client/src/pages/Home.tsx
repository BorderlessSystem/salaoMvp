import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";
import { APP_TITLE, getLoginUrl } from "@/const";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      // Redirect based on user role
      if (user.role === "salon_owner") {
        setLocation("/salon-owner");
      } else if (user.role === "professional") {
        setLocation("/professional");
      } else if (user.role === "client") {
        setLocation("/client");
      } else if (user.role === "admin") {
        setLocation("/admin");
      } else {
        // User is authenticated but hasn't completed registration
        setLocation("/select-user-type");
      }
    }
  }, [user, loading, isAuthenticated, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/20 to-background">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Plataforma Completa de Agendamento</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            <span className="text-gradient">Gestão Inteligente</span>
            <br />
            para Salões de Beleza
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            Simplifique agendamentos, gerencie profissionais e acompanhe o crescimento do seu negócio em uma única plataforma.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isAuthenticated ? (
              <>
                <Button
                  size="lg"
                  className="text-lg px-8 py-6"
                  onClick={() => window.location.href = getLoginUrl()}
                >
                  Entrar na Plataforma
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-lg px-8 py-6"
                  onClick={() => setLocation("/select-user-type")}
                >
                  Criar Conta
                </Button>
              </>
            ) : (
              <Button
                size="lg"
                className="text-lg px-8 py-6"
                onClick={() => {
                  // Redirect based on role
                  if (user?.role === "salon_owner") setLocation("/salon-owner");
                  else if (user?.role === "professional") setLocation("/professional");
                  else if (user?.role === "client") setLocation("/client");
                  else if (user?.role === "admin") setLocation("/admin");
                  else setLocation("/select-user-type");
                }}
              >
                Ir para Dashboard
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="bg-card p-8 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Agendamento Online</h3>
            <p className="text-muted-foreground">
              Clientes agendam serviços facilmente, com confirmação automática e lembretes por e-mail.
            </p>
          </div>

          <div className="bg-card p-8 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Gestão de Profissionais</h3>
            <p className="text-muted-foreground">
              Controle completo de profissionais CLT e MEI, com códigos únicos de vinculação.
            </p>
          </div>

          <div className="bg-card p-8 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Relatórios Detalhados</h3>
            <p className="text-muted-foreground">
              Acompanhe receitas, serviços realizados e performance com relatórios automáticos em PDF.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 rounded-3xl p-12 text-center border">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Pronto para transformar seu salão?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Junte-se a centenas de salões que já usam nossa plataforma para gerenciar seus negócios.
          </p>
          <Button
            size="lg"
            className="text-lg px-8 py-6"
onClick={() => {
              if (!isAuthenticated) {
                window.location.href = getLoginUrl();
              } else if (user?.role === "salon_owner") {
                setLocation("/salon-owner");
              } else if (user?.role === "professional") {
                setLocation("/professional");
              } else if (user?.role === "client") {
                setLocation("/client");
              } else if (user?.role === "admin") {
                setLocation("/admin");
              } else {
                setLocation("/select-user-type");
              }
            }}
          >
            Começar Agora
          </Button>
        </div>
      </div>
    </div>
  );
}
