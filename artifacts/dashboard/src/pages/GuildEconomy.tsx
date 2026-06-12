import { useParams } from "wouter";
import { useGetLeaderboard, getGetLeaderboardQueryKey } from "@workspace/api-client-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Coins, Trophy } from "lucide-react";

export default function GuildEconomy() {
  const { guildId } = useParams<{ guildId: string }>();

  const { data: leaderboard, isLoading } = useGetLeaderboard(guildId!, {
    query: {
      enabled: !!guildId,
      queryKey: getGetLeaderboardQueryKey(guildId!),
    },
  });

  const sortedByBalance = leaderboard ? [...leaderboard].sort((a, b) => (b.balance || 0) - (a.balance || 0)) : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Economy Top Users</h1>
          <p className="text-muted-foreground mt-2">Richest members in your server.</p>
        </div>
        <div className="p-3 bg-chart-3/10 rounded-xl border border-chart-3/20">
          <Coins className="w-6 h-6 text-chart-3" />
        </div>
      </div>

      <div className="border border-border rounded-xl bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="w-[100px] text-center">Rank</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead className="text-right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border">
                  <TableCell className="text-center"><Skeleton className="h-6 w-6 mx-auto rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-4 w-24 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : !sortedByBalance || sortedByBalance.length === 0 ? (
              <TableRow className="border-border hover:bg-transparent">
                <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                  No economy data available.
                </TableCell>
              </TableRow>
            ) : (
              sortedByBalance.map((entry, index) => (
                <TableRow key={entry.id} className="border-border hover:bg-secondary/20 transition-colors">
                  <TableCell className="text-center font-bold">
                    {index === 0 ? (
                      <div className="mx-auto w-8 h-8 rounded-full bg-chart-3/20 flex items-center justify-center text-chart-3 border border-chart-3/30">
                        1
                      </div>
                    ) : index === 1 ? (
                      <div className="mx-auto w-8 h-8 rounded-full bg-slate-300/20 flex items-center justify-center text-slate-300 border border-slate-300/30">
                        2
                      </div>
                    ) : index === 2 ? (
                      <div className="mx-auto w-8 h-8 rounded-full bg-amber-700/20 flex items-center justify-center text-amber-700 border border-amber-700/30">
                        3
                      </div>
                    ) : (
                      <span className="text-muted-foreground">{index + 1}</span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{entry.userId}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant="secondary" className="font-mono bg-secondary font-bold text-sm">
                      {entry.balance?.toLocaleString() || 0} 🪙
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
