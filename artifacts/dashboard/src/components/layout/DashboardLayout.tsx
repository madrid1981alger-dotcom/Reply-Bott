import { useEffect, useState } from "react";
import { useLocation, Link, useParams } from "wouter";
import { useGetMe } from "@workspace/api-client-react";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { LayoutDashboard, Shield, Coins, TrendingUp, Ticket as TicketIcon, Settings, LogOut, Command } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const params = useParams();
  const guildId = params.guildId;

  // Extract session from URL synchronously before any API hooks fire.
  // useState initializer runs during render, before useEffect, so the token
  // is in localStorage by the time useGetMe / useListGuilds make their first request.
  const [_sessionInitialized] = useState(() => {
    const url = new URL(window.location.href);
    const session = url.searchParams.get("session");
    if (session) {
      localStorage.setItem("session_id", session);
      url.searchParams.delete("session");
      window.history.replaceState({}, "", url.toString());
    }
    return true;
  });

  useEffect(() => {
    void _sessionInitialized; // suppress unused warning
  }, [_sessionInitialized]);

  const { data: user, isLoading } = useGetMe({
    query: {
      queryKey: getGetMeQueryKey(),
      retry: false,
    },
  });

  const handleLogout = () => {
    localStorage.removeItem("session_id");
    setLocation("/");
  };

  const navItems = guildId
    ? [
        { label: "Overview", icon: LayoutDashboard, href: `/dashboard/${guildId}` },
        { label: "Moderation", icon: Shield, href: `/dashboard/${guildId}/moderation` },
        { label: "Economy", icon: Coins, href: `/dashboard/${guildId}/economy` },
        { label: "Leveling", icon: TrendingUp, href: `/dashboard/${guildId}/leveling` },
        { label: "Tickets", icon: TicketIcon, href: `/dashboard/${guildId}/tickets` },
        { label: "Settings", icon: Settings, href: `/dashboard/${guildId}/settings` },
      ]
    : [];

  return (
    <SidebarProvider>
      <div className="flex min-h-[100dvh] w-full bg-background dark text-foreground">
        <Sidebar variant="inset" className="border-r border-border">
          <SidebarHeader className="border-b border-border p-4">
            <Link href="/dashboard" className="flex items-center gap-3 font-semibold text-lg text-primary hover:opacity-80 transition-opacity">
              <div className="bg-primary/10 p-2 rounded-lg">
                <Command className="w-5 h-5 text-primary" />
              </div>
              NexusBot
            </Link>
          </SidebarHeader>

          <SidebarContent>
            {guildId ? (
              <SidebarGroup>
                <SidebarGroupLabel className="text-muted-foreground uppercase text-xs tracking-wider font-semibold">Server Management</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {navItems.map((item) => {
                      const isActive = window.location.pathname === item.href;
                      return (
                        <SidebarMenuItem key={item.label}>
                          <SidebarMenuButton asChild isActive={isActive} tooltip={item.label}>
                            <Link href={item.href} className="flex items-center gap-3">
                              <item.icon className="w-4 h-4" />
                              <span>{item.label}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ) : (
              <div className="p-4 text-sm text-muted-foreground">Select a server to manage</div>
            )}
          </SidebarContent>

          <SidebarFooter className="border-t border-border p-4">
            {isLoading ? (
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ) : user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 overflow-hidden">
                  <Avatar className="w-10 h-10 border border-border">
                    <AvatarImage src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`} />
                    <AvatarFallback>{user.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-sm font-medium truncate text-foreground">{user.username}</span>
                    <span className="text-xs text-muted-foreground truncate">#{user.discriminator}</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Button asChild className="w-full">
                <a href="/api/auth/login">Login with Discord</a>
              </Button>
            )}
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          <div className="md:hidden p-4 border-b border-border flex items-center bg-card">
            <SidebarTrigger />
            <span className="ml-4 font-semibold text-primary">NexusBot</span>
          </div>
          <div className="flex-1 overflow-auto bg-background p-4 md:p-8 relative">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
              <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
            </div>
            
            <div className="max-w-6xl mx-auto relative z-10">
              {children}
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
