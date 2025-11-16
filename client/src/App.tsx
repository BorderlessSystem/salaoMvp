import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import SelectUserType from "./pages/SelectUserType";
import RegisterSalonOwner from "./pages/RegisterSalonOwner";
import RegisterProfessional from "./pages/RegisterProfessional";
import RegisterClient from "./pages/RegisterClient";
import SalonOwnerDashboard from "./pages/SalonOwnerDashboard";
import ProfessionalDashboard from "./pages/ProfessionalDashboard";
import ClientDashboard from "./pages/ClientDashboard";
import AdminDashboard from "./pages/AdminDashboard";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/select-user-type"} component={SelectUserType} />
      <Route path={"/register/salon-owner"} component={RegisterSalonOwner} />
      <Route path={"/register/professional"} component={RegisterProfessional} />
      <Route path={"/register/client"} component={RegisterClient} />
      <Route path={"/salon-owner"} component={SalonOwnerDashboard} />
      <Route path={"/professional"} component={ProfessionalDashboard} />
      <Route path={"/client"} component={ClientDashboard} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
