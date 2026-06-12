import { useParams } from "wouter";
import { useGetWarnings, getGetWarningsQueryKey } from "@workspace/api-client-react";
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
import { AlertCircle, Shield } from "lucide-react";

export default function GuildModeration() {
  const { guildId } = useParams<{ guildId: string }>();

  const { data: warnings, isLoading } = useGetWarnings(guildId!, {
    query: {
      enabled: !!guildId,
      queryKey: getGetWarningsQueryKey(guildId!),
    },
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Moderation Log</h1>
        <p className="text-muted-foreground mt-2">View active warnings and infractions for this server.</p>
      </div>

      <div className="border border-border rounded-xl bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="w-[100px]">ID</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead>Moderator ID</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border">
                  <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-6 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : !warnings || warnings.length === 0 ? (
              <TableRow className="border-border hover:bg-transparent">
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Shield className="w-8 h-8 text-muted-foreground/50" />
                    <span>No warnings found for this server.</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              warnings.map((warning) => (
                <TableRow key={warning.id} className="border-border border-b hover:bg-secondary/20 transition-colors">
                  <TableCell className="font-mono text-xs font-medium text-muted-foreground">#{warning.id}</TableCell>
                  <TableCell className="font-mono text-xs">{warning.userId}</TableCell>
                  <TableCell className="font-mono text-xs">{warning.moderatorId}</TableCell>
                  <TableCell className="max-w-md truncate">{warning.reason}</TableCell>
                  <TableCell className="text-right">
                    {warning.active ? (
                      <Badge variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20">Active</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-muted text-muted-foreground border-border">Resolved</Badge>
                    )}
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
