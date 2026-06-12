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
import { TrendingUp, Award } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function GuildLeveling() {
  const { guildId } = useParams<{ guildId: string }>();

  const { data: leaderboard, isLoading } = useGetLeaderboard(guildId!, {
    query: {
      enabled: !!guildId,
      queryKey: getGetLeaderboardQueryKey(guildId!),
    },
  });

  const sortedByXp = leaderboard ? [...leaderboard].sort((a, b) => b.xp - a.xp) : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leveling Leaderboard</h1>
          <p className="text-muted-foreground mt-2">Top active members by XP.</p>
        </div>
        <div className="p-3 bg-chart-1/10 rounded-xl border border-chart-1/20">
          <TrendingUp className="w-6 h-6 text-chart-1" />
        </div>
      </div>

      <div className="border border-border rounded-xl bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="w-[80px] text-center">Rank</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead className="w-[120px] text-center">Level</TableHead>
              <TableHead className="w-[300px]">XP Progress</TableHead>
              <TableHead className="text-right">Messages</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border">
                  <TableCell className="text-center"><Skeleton className="h-6 w-6 mx-auto rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell className="text-center"><Skeleton className="h-6 w-12 mx-auto" /></TableCell>
                  <TableCell><Skeleton className="h-2 w-full rounded-full" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : !sortedByXp || sortedByXp.length === 0 ? (
              <TableRow className="border-border hover:bg-transparent">
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  No leveling data available.
                </TableCell>
              </TableRow>
            ) : (
              sortedByXp.map((entry, index) => {
                const nextLevelXp = (entry.level + 1) * 1000;
                const progress = Math.min(100, Math.max(0, (entry.xp / nextLevelXp) * 100));
                
                return (
                  <TableRow key={entry.id} className="border-border hover:bg-secondary/20 transition-colors">
                    <TableCell className="text-center font-bold">
                      {index < 3 ? (
                        <Award className={`w-5 h-5 mx-auto ${index === 0 ? 'text-chart-3' : index === 1 ? 'text-slate-300' : 'text-amber-700'}`} />
                      ) : (
                        <span className="text-muted-foreground">{index + 1}</span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-sm">{entry.userId}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold">
                        Lvl {entry.level}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Progress value={progress} className="h-2" />
                        <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                          {entry.xp} / {nextLevelXp}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground font-medium">
                      {entry.messageCount.toLocaleString()}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
