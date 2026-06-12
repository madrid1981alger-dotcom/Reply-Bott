import { useEffect } from "react";
import { useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetGuild, getGetGuildQueryKey, useUpdateGuild } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Save, ShieldAlert, Bot, MessageSquare } from "lucide-react";

const formSchema = z.object({
  prefix: z.string().min(1).max(5),
  welcomeChannelId: z.string().optional().nullable(),
  welcomeMessage: z.string().optional().nullable(),
  autoRoleId: z.string().optional().nullable(),
  antiSpam: z.boolean(),
  antiLinks: z.boolean(),
  antiProfanity: z.boolean(),
  levelingEnabled: z.boolean(),
  economyEnabled: z.boolean(),
  musicEnabled: z.boolean(),
});

type FormValues = z.infer<typeof formSchema>;

export default function GuildSettings() {
  const { guildId } = useParams<{ guildId: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: guild, isLoading } = useGetGuild(guildId!, {
    query: {
      enabled: !!guildId,
      queryKey: getGetGuildQueryKey(guildId!),
    },
  });

  const updateGuild = useUpdateGuild();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prefix: "!",
      welcomeChannelId: "",
      welcomeMessage: "",
      autoRoleId: "",
      antiSpam: false,
      antiLinks: false,
      antiProfanity: false,
      levelingEnabled: false,
      economyEnabled: false,
      musicEnabled: false,
    },
  });

  useEffect(() => {
    if (guild) {
      form.reset({
        prefix: guild.prefix || "!",
        welcomeChannelId: guild.welcomeChannelId || "",
        welcomeMessage: guild.welcomeMessage || "",
        autoRoleId: guild.autoRoleId || "",
        antiSpam: guild.antiSpam ?? false,
        antiLinks: guild.antiLinks ?? false,
        antiProfanity: guild.antiProfanity ?? false,
        levelingEnabled: guild.levelingEnabled ?? false,
        economyEnabled: guild.economyEnabled ?? false,
        musicEnabled: guild.musicEnabled ?? false,
      });
    }
  }, [guild, form]);

  const onSubmit = (values: FormValues) => {
    updateGuild.mutate(
      {
        id: guildId!,
        data: values,
      },
      {
        onSuccess: (data) => {
          queryClient.setQueryData(getGetGuildQueryKey(guildId!), data);
          toast({
            title: "Settings Saved",
            description: "Guild configuration updated successfully.",
          });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to update settings. Please try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Card className="bg-card border-border">
          <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Server Settings</h1>
        <p className="text-muted-foreground mt-2">Configure core bot behaviors for {guild?.name}.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          
          <Card className="bg-card border-border shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2 mb-1">
                <Bot className="w-5 h-5 text-primary" />
                <CardTitle>General Settings</CardTitle>
              </div>
              <CardDescription>Basic configuration for the bot in your server.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="prefix"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Command Prefix</FormLabel>
                      <FormControl>
                        <Input {...field} className="bg-secondary/50 font-mono" placeholder="!" />
                      </FormControl>
                      <FormDescription>The character used to trigger bot commands.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="autoRoleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Auto Role ID (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} className="bg-secondary/50 font-mono text-sm" placeholder="1234567890" />
                      </FormControl>
                      <FormDescription>Role ID assigned to new members automatically.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2 mb-1">
                <MessageSquare className="w-5 h-5 text-primary" />
                <CardTitle>Welcome System</CardTitle>
              </div>
              <CardDescription>Configure the welcome message for new members.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="welcomeChannelId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Welcome Channel ID</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} className="bg-secondary/50 font-mono text-sm" placeholder="1234567890" />
                    </FormControl>
                    <FormDescription>Channel where welcome messages will be sent.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="welcomeMessage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Welcome Message</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} className="bg-secondary/50" placeholder="Welcome {user} to {server}!" />
                    </FormControl>
                    <FormDescription>Variables available: {"{user}, {server}"}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm border-t-primary/20">
            <CardHeader>
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-5 h-5 text-destructive" />
                <CardTitle>Auto Moderation</CardTitle>
              </div>
              <CardDescription>Protect your server with automated filters.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="antiSpam"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border/50 p-4 bg-secondary/20">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Anti-Spam Filter</FormLabel>
                        <FormDescription>
                          Automatically delete spam messages and warn users.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="antiLinks"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border/50 p-4 bg-secondary/20">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Anti-Links</FormLabel>
                        <FormDescription>
                          Block unauthorized links from being posted.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="antiProfanity"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border/50 p-4 bg-secondary/20">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Anti-Profanity</FormLabel>
                        <FormDescription>
                          Filter out explicit and inappropriate language.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardHeader>
              <CardTitle>Modules</CardTitle>
              <CardDescription>Enable or disable core bot features.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="levelingEnabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4 bg-card">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Leveling System</FormLabel>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="economyEnabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4 bg-card">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Economy System</FormLabel>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="musicEnabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4 bg-card">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Music Player</FormLabel>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <div className="fixed bottom-0 left-0 right-0 p-4 bg-card/80 backdrop-blur-md border-t border-border flex justify-end z-40 md:pl-64">
            <div className="max-w-6xl w-full mx-auto flex justify-end gap-4 px-4 md:px-8">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => form.reset()}
                disabled={!form.formState.isDirty || updateGuild.isPending}
              >
                Discard Changes
              </Button>
              <Button 
                type="submit" 
                className="min-w-[120px]"
                disabled={!form.formState.isDirty || updateGuild.isPending}
              >
                {updateGuild.isPending ? "Saving..." : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Settings
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
