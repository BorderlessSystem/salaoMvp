# TODO - Plataforma de Agendamento para Salões de Beleza

## 1. Estrutura do Banco de Dados
- [x] Criar tabela de salões com dados completos
- [x] Criar tabela de profissionais (CLT e MEI)
- [x] Criar tabela de clientes
- [x] Criar tabela de serviços e categorias
- [x] Criar tabela de agendamentos
- [x] Criar tabela de códigos únicos para vinculação
- [x] Criar tabela de pagamentos e assinaturas
- [x] Criar tabela de relatórios gerados
- [x] Criar tabela de horários de trabalho dos profissionais
- [x] Criar tabela de configurações do salão

## 2. Sistema de Autenticação e Cadastros
- [x] Implementar cadastro diferenciado para dono do salão
- [x] Implementar cadastro de profissional CLT com validação de CPF
- [x] Implementar cadastro de profissional MEI com validação de CNPJ
- [x] Implementar cadastro simplificado de cliente
- [x] Criar sistema de roles (dono, profissional, cliente, admin)
- [x] Implementar validação de campos obrigatórios por tipo de usuário

## 3. Gestão de Salões e Código Único
- [x] Criar sistema de geração de código único por salão
- [x] Implementar limite de profissionais por código
- [x] Criar sistema de incremento de profissionais (15% adicional)
- [x] Implementar vinculação de profissionais via código único
- [x] Criar validação de vagas disponíveis (CLT vs MEI)
- [x] Implementar geração de novo código ao incrementar vagas

## 4. Sistema de Serviços
- [ ] Criar CRUD de categorias de serviços
- [ ] Criar CRUD de serviços com preço fixo ou faixa de preço
- [ ] Implementar vinculação de serviços aos profissionais
- [ ] Permitir profissional ajustar preço dentro da faixa permitida
- [ ] Criar sistema de registro de serviços realizados

## 5. Sistema de Agendamentos
- [ ] Criar interface de agendamento para clientes
- [ ] Implementar visualização de horários disponíveis
- [ ] Criar sistema de bloqueio automático de horários
- [ ] Implementar cancelamento de agendamentos
- [ ] Implementar reagendamento
- [ ] Criar sistema de confirmação automática
- [ ] Implementar regras de cancelamento/reagendamento do salão

## 6. Gestão de Disponibilidade
- [ ] Criar sistema de configuração de horários de expediente do salão
- [ ] Implementar configuração de horários de trabalho dos profissionais
- [ ] Criar sistema de folgas e dias de descanso
- [ ] Implementar atualização automática de disponibilidade

## 7. Dashboard do Dono
- [ ] Criar visualização de lista de profissionais ativos
- [ ] Implementar status de pagamento e histórico
- [ ] Criar botão de geração de relatório diário
- [ ] Implementar visualização de relatórios em tempo real
- [ ] Criar interface de solicitação de incremento de profissionais
- [ ] Implementar cálculo automático de valor adicional
- [ ] Criar exportação de relatórios em PDF

## 8. Dashboard do Profissional
- [ ] Criar visualização de agenda diária
- [ ] Implementar registro de serviços realizados
- [ ] Criar sistema de valores cobrados
- [ ] Implementar gestão de cancelamentos
- [ ] Criar visualização de próximos clientes
- [ ] Implementar configuração de horários de trabalho

## 9. Dashboard do Cliente
- [ ] Criar sistema de adição de salões favoritos
- [ ] Implementar interface de agendamento
- [ ] Criar visualização de histórico de agendamentos
- [ ] Implementar cancelamento e reagendamento
- [ ] Criar visualização de agendamentos futuros

## 10. Sistema de Relatórios
- [ ] Implementar relatório diário detalhado
- [ ] Criar relatório semanal agregado
- [ ] Criar relatório quinzenal agregado
- [ ] Criar relatório mensal agregado
- [ ] Criar relatório semestral agregado
- [ ] Criar relatório anual agregado
- [ ] Implementar exportação em PDF
- [ ] Criar sistema de geração automática anual (dia 365/366)
- [ ] Implementar métricas e comparativos de performance

## 11. Sistema de Pagamentos (Stripe)
- [ ] Integrar Stripe para pagamentos
- [ ] Implementar plano anual (R$ 1.500)
- [ ] Implementar plano mensal parcelado (R$ 200/mês até 12x)
- [ ] Criar sistema de cobrança de incremento (15%)
- [ ] Implementar checkout vinculado ao dono
- [ ] Criar histórico de pagamentos
- [ ] Implementar verificação de status de assinatura

## 12. Sistema de Notificações por E-mail
- [ ] Implementar notificação de novo agendamento para profissional
- [ ] Implementar notificação de cancelamento para profissional
- [ ] Implementar notificação de alteração de horário para profissional
- [ ] Implementar confirmação de agendamento para cliente
- [ ] Implementar notificação de cancelamento para cliente
- [ ] Implementar notificação de alteração para cliente
- [ ] Criar sistema de lembretes para clientes

## 13. Painel Administrativo do Sistema
- [ ] Criar visualização de ganhos totais
- [ ] Implementar métricas de clientes cadastrados
- [ ] Criar perspectiva de recebimentos futuros
- [ ] Implementar tela de configuração de chave API do Stripe
- [ ] Criar dashboard de métricas gerais do sistema

## 14. Interface e UX
- [x] Criar design system e paleta de cores
- [x] Implementar navegação apropriada para cada tipo de usuário
- [ ] Criar componentes reutilizáveis
- [ ] Implementar estados de loading e erro
- [ ] Criar páginas responsivas para mobile
- [ ] Implementar feedback visual para ações do usuário

## 15. Validações e Segurança
- [ ] Implementar validação de CPF
- [ ] Implementar validação de CNPJ MEI
- [ ] Criar validação de e-mail
- [ ] Implementar validação de telefone com DDD
- [ ] Criar sistema de permissões por role
- [ ] Implementar proteção de rotas sensíveis

## 16. Testes e Finalização
- [ ] Testar fluxo completo de cadastro de dono
- [ ] Testar fluxo de vinculação de profissionais
- [ ] Testar fluxo de agendamento de clientes
- [ ] Testar geração de relatórios
- [ ] Testar integração com Stripe
- [ ] Testar sistema de notificações
- [ ] Criar checkpoint final


## Status do Desenvolvimento - Checkpoint 1

### ✅ Funcionalidades Implementadas

**Backend Completo:**
- [x] 17 tabelas do banco de dados criadas e migradas
- [x] Helpers de banco de dados para todas as operações
- [x] Procedures tRPC completos para todas as entidades
- [x] Sistema de autenticação com 4 roles (admin, salon_owner, professional, client)
- [x] Integração com Stripe configurada

**Frontend Implementado:**
- [x] Design system com paleta elegante para salão de beleza
- [x] Página inicial com hero section e features
- [x] Sistema de seleção de tipo de usuário
- [x] Página de cadastro para dono de salão (com planos)
- [x] Página de cadastro para profissional (CLT/MEI)
- [x] Página de cadastro para cliente
- [x] Dashboard do dono de salão (visão geral, profissionais, códigos)
- [x] Dashboard do profissional (agendamentos)
- [x] Dashboard do cliente (agendamentos, salões)
- [x] Dashboard administrativo (métricas do sistema)
- [x] Roteamento baseado em roles

**Sistema de Gestão:**
- [x] Geração automática de código único por salão
- [x] Controle de vagas CLT e MEI
- [x] Sistema de incremento de profissionais (15%)
- [x] Vinculação de profissionais via código

### 🔄 Próximas Funcionalidades a Implementar

**Alta Prioridade:**
- [ ] Interface completa de agendamento com calendário interativo
- [ ] Sistema de disponibilidade de horários dos profissionais
- [ ] CRUD completo de serviços e categorias
- [ ] Geração de relatórios em PDF
- [ ] Sistema de notificações por e-mail

**Média Prioridade:**
- [ ] Página de checkout com Stripe
- [ ] Histórico de pagamentos
- [ ] Cancelamento e reagendamento de serviços
- [ ] Filtros e busca avançada
- [ ] Exportação de relatórios em Excel

**Baixa Prioridade:**
- [ ] Integração com Google Calendar
- [ ] Controle de estoque
- [ ] Notificações push/SMS
- [ ] App mobile


## Correções Urgentes - Roteamento de Dashboards

- [x] Corrigir Home.tsx para redirecionar corretamente baseado no role
- [x] Remover rota duplicada /dashboard
- [x] Garantir que cada role vá para sua rota específica:
  - salon_owner → /salon-owner
  - professional → /professional  
  - client → /client
  - admin → /admin
- [x] Implementar funcionalidades específicas do Dashboard do Dono (relatórios, incremento de profissionais)
- [x] Implementar funcionalidades específicas do Dashboard do Profissional (registro de serviços, valores cobrados)
- [x] Implementar funcionalidades específicas do Dashboard do Cliente (adicionar salões, fazer agendamentos)
- [x] Implementar funcionalidades específicas do Dashboard Admin (configuração Stripe, métricas do sistema)
