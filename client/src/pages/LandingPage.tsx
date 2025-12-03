import React from 'react';
import { useLocation } from 'wouter';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useSession } from '@/context/SessionContext';
import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react";
import { Role } from '@/types';

export function LandingPage() {
  const [, setLocation] = useLocation();
  const { joinSession } = useSession();
  const [name, setName] = React.useState("Alex Chen");
  const [role, setRole] = React.useState<Role>("Employee");
  const [sessionId, setSessionId] = React.useState("TR-8829");
  const [isLoading, setIsLoading] = React.useState(false);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await joinSession(sessionId, name, role);
    setIsLoading(false);
    setLocation(`/session/${sessionId}`);
  };

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-50 to-transparent -z-10" />
      <div className="absolute top-20 -left-20 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
      <div className="absolute top-20 -right-20 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />

      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary text-primary-foreground mb-4 shadow-lg shadow-primary/20">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-heading font-bold tracking-tight text-foreground">Tara Voice Assistant</h1>
          <p className="text-muted-foreground">Simultaneous three-way performance reviews with real-time bias detection and insights.</p>
        </div>

        <Card className="border-border/50 shadow-xl">
          <CardHeader>
            <CardTitle>Join Session</CardTitle>
            <CardDescription>Enter your details to join the review room.</CardDescription>
          </CardHeader>
          <form onSubmit={handleJoin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input 
                  id="name" 
                  placeholder="e.g. Alex Chen" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required
                  className="bg-muted/20"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="role">Your Role</Label>
                <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                  <SelectTrigger className="bg-muted/20">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Employee">Employee (Reviewee)</SelectItem>
                    <SelectItem value="Manager">Manager (Reviewer)</SelectItem>
                    <SelectItem value="HR">HR Representative</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="session">Session Code</Label>
                <Input 
                  id="session" 
                  placeholder="e.g. TR-8829" 
                  value={sessionId} 
                  onChange={(e) => setSessionId(e.target.value)}
                  className="font-mono uppercase bg-muted/20"
                />
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-4">
              <Button type="submit" className="w-full h-11 text-base" disabled={isLoading}>
                {isLoading ? "Connecting..." : "Enter Session"}
                {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
              </Button>
              <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center">
                <ShieldCheck className="h-3 w-3" />
                <span>Secure, private, and encrypted session</span>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
