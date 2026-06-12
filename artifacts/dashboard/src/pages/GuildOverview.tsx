import { useParams } from "wouter";
import { useGetGuildStats, getGetGuildStatsQueryKey, useGetGuild, getGetGuildQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, AlertTriangle, TicketIcon, CheckCircle2 } from "lucide-react";

export default function GuildOverview() {
  const { guildId } = useParams<{ guildId: string }>();

  const { data: stats, isLoading: statsLoading } = useGetGuildStats(guildId!, {
    query: {
      enabled: !!guildId,
      queryKey: getGetGuildStatsQueryKey(guildId!),
    },
  });

  const { data: guild, isLoading: guildLoading } = useGetGuild(guildId!, {
    query: {
      enabled: !!guildId,
      queryKey: getGetGuildQueryKey(guildId!),
    },
  });

  if (statsLoading || guildLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">{guild?.name || "Server"} Overview</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Members" 
          value={stats?.members || 0} 
          icon={Users} 
          trend="+12%" 
          trendUp={true} 
        />
        <StatCard 
          title="Active Warnings" 
          value={stats?.warnings || 0} 
          icon={AlertTriangle} 
          trend="-2%" 
          trendUp={false}
          color="text-destructive"
        />
        <StatCard 
          title="Open Tickets" 
          value={stats?.openTickets || 0} 
          icon={TicketIcon} 
          trend="+5" 
          trendUp={false}
          color="text-chart-3"
        />
        <StatCard 
          title="Closed Tickets" 
          value={stats?.closedTickets || 0} 
          icon={CheckCircle2} 
          trend="+28" 
          trendUp={true}
          color="text-chart-2"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50 border border-border/50">
                <div className="w-2 h-2 rounded-full bg-chart-2" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Ticket #104 Closed</p>
                  <p className="text-xs text-muted-foreground">by AdminUser</p>
                </div>
                <span className="text-xs text-muted-foreground">10m ago</span>
              </div>
              <div className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50 border border-border/50">
                <div className="w-2 h-2 rounded-full bg-destructive" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Warning Issued</p>
                  <p className="text-xs text-muted-foreground">to User#1234 for spam</p>
                </div>
                <span className="text-xs text-muted-foreground">1h ago</span>
              </div>
              <div className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50 border border-border/50">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Settings Updated</p>
                  <p className="text-xs text-muted-foreground">Anti-spam enabled</p>
                </div>
                <span className="text-xs text-muted-foreground">2h ago</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>System Status</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
              <StatusRow label="Bot Latency" value="42ms" status="healthy" />
              <StatusRow label="API Latency" value="12ms" status="healthy" />
              <StatusRow label="Database Sync" value="Synced" status="healthy" />
              <StatusRow label="Module Load" value="All Online" status="healthy" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, trendUp, color = "text-primary" }: any) {
  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-foreground">{value.toLocaleString()}</p>
          </div>
          <div className={`p-3 bg-secondary rounded-xl ${color}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
        <div className="mt-4 flex items-center text-sm">
          <span className={`font-medium ${trendUp ? 'text-chart-2' : 'text-destructive'}`}>
            {trend}
          </span>
          <span className="text-muted-foreground ml-2">from last month</span>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusRow({ label, value, status }: { label: string, value: string, status: 'healthy' | 'warning' | 'error' }) {
  const colors = {
    healthy: 'bg-chart-2',
    warning: 'bg-chart-3',
    error: 'bg-destructive'
  };

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">{value}</span>
        <div className={`w-2 h-2 rounded-full ${colors[status]}`} />
      </div>
    </div>
  );
}