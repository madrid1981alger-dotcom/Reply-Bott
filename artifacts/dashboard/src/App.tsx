import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import LandingPage from "@/pages/LandingPage";
import DashboardPage from "@/pages/DashboardPage";
import GuildOverview from "@/pages/GuildOverview";
import GuildModeration from "@/pages/GuildModeration";
import GuildEconomy from "@/pages/GuildEconomy";
import GuildLeveling from "@/pages/GuildLeveling";
import GuildTickets from "@/pages/GuildTickets";
import GuildSettings from "@/pages/GuildSettings";
import DashboardLayout from "@/components/layout/DashboardLayout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/dashboard">
        <DashboardLayout>
          <DashboardPage />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/:guildId">
        <DashboardLayout>
          <GuildOverview />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/:guildId/moderation">
        <DashboardLayout>
          <GuildModeration />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/:guildId/economy">
        <DashboardLayout>
          <GuildEconomy />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/:guildId/leveling">
        <DashboardLayout>
          <GuildLeveling />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/:guildId/tickets">
        <DashboardLayout>
          <GuildTickets />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/:guildId/settings">
        <DashboardLayout>
          <GuildSettings />
        </DashboardLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
