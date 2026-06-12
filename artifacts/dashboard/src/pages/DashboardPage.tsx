import { useListGuilds, getListGuildsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function DashboardPage() {
  const { data: guilds, isLoading, isError } = useListGuilds({
    query: {
      queryKey: getListGuildsQueryKey(),
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Select a Server</h1>
          <p className="text-muted-foreground mt-1">Choose a guild to manage NexusBot settings.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="bg-card border-border overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-4">
                  <Skeleton className="w-14 h-14 rounded-2xl" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              </CardHeader>
              <CardFooter className="pt-0">
                <Skeleton className="h-10 w-full rounded-md" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>Failed to load your servers. Please try logging in again.</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Select a Server</h1>
        <p className="text-muted-foreground mt-2">Manage your servers where you have administrative permissions.</p>
      </div>

      {guilds?.length === 0 ? (
        <div className="text-center py-24 bg-card border border-border rounded-xl">
          <p className="text-lg text-muted-foreground">You don't have any manageable servers.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {guilds?.map((guild) => (
            <Card key={guild.id} className="bg-card border-border hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/5 overflow-hidden flex flex-col group">
              <CardHeader className="pb-4 flex-1">
                <div className="flex items-start gap-4">
                  {guild.iconUrl ? (
                    <img 
                      src={guild.iconUrl} 
                      alt={guild.name} 
                      className="w-14 h-14 rounded-2xl object-cover ring-1 ring-border group-hover:ring-primary/30 transition-all"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-xl font-bold text-secondary-foreground ring-1 ring-border">
                      {guild.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0 pt-1">
                    <CardTitle className="text-lg truncate group-hover:text-primary transition-colors" title={guild.name}>{guild.name}</CardTitle>
                    {guild.owner && <span className="text-xs text-primary font-medium uppercase tracking-wide">Owner</span>}
                  </div>
                </div>
              </CardHeader>
              <CardFooter className="pt-0">
                {guild.botAdded ? (
                  <Button asChild className="w-full font-semibold shadow-sm" variant="secondary">
                    <Link href={`/dashboard/${guild.id}`}>Manage Server</Link>
                  </Button>
                ) : (
                  <Button asChild className="w-full font-semibold bg-primary text-primary-foreground hover:bg-primary/90">
                    <a href={`/api/auth/login`} target="_blank" rel="noreferrer">Add Bot</a>
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
