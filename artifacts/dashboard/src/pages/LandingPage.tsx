import { Button } from "@/components/ui/button";
import { Command, Shield, Coins, TrendingUp, Ticket as TicketIcon } from "lucide-react";
import { Link } from "wouter";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";

export default function LandingPage() {
  const { data: user } = useGetMe({
    query: {
      queryKey: getGetMeQueryKey(),
      retry: false,
    },
  });

  return (
    <div className="min-h-[100dvh] bg-background text-foreground dark flex flex-col selection:bg-primary/30">
      <nav className="border-b border-border/50 bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Command className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg tracking-tight">NexusBot</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Button asChild variant="secondary" className="font-medium">
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            ) : (
              <Button asChild className="font-medium bg-primary text-primary-foreground hover:bg-primary/90">
                <a href="/api/auth/login">Login with Discord</a>
              </Button>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/20 blur-[120px] rounded-full opacity-50" />
        </div>

        <div className="max-w-4xl mx-auto px-6 py-24 text-center relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 border border-primary/20">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            V2.0 Now Available
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-white/60 mb-6 max-w-3xl">
            The Ultimate Mission Control for your Discord.
          </h1>
          
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
            A precise, powerful, and data-rich dashboard to manage moderation, economy, leveling, and tickets. Built for server owners who demand total control.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {user ? (
              <Button asChild size="lg" className="h-14 px-8 text-base font-semibold shadow-lg shadow-primary/20">
                <Link href="/dashboard">Open Dashboard</Link>
              </Button>
            ) : (
              <Button asChild size="lg" className="h-14 px-8 text-base font-semibold shadow-lg shadow-primary/20">
                <a href="/api/auth/login">Add to Server</a>
              </Button>
            )}
            <Button variant="outline" size="lg" className="h-14 px-8 text-base font-semibold border-border bg-background/50 backdrop-blur">
              View Documentation
            </Button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-24 w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
          <FeatureCard 
            icon={Shield} 
            title="Advanced Moderation" 
            description="Auto-moderation, warning systems, and deep audit logs to keep your community safe."
          />
          <FeatureCard 
            icon={Coins} 
            title="Economy System" 
            description="Engage users with a robust currency system, leaderboards, and daily rewards."
          />
          <FeatureCard 
            icon={TrendingUp} 
            title="Leveling" 
            description="Reward activity with XP, dynamic rank cards, and role rewards."
          />
          <FeatureCard 
            icon={TicketIcon} 
            title="Ticket Support" 
            description="Clean, organized support ticket management with auto-transcripts."
          />
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="bg-card/50 backdrop-blur border border-border p-6 rounded-2xl flex flex-col items-start text-left hover:bg-card/80 transition-colors">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <h3 className="text-xl font-bold mb-2 text-foreground">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
