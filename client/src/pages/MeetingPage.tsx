import React, { useState, useEffect } from 'react';
import { useSession } from '@/context/SessionContext';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConsentModal } from '@/components/ConsentModal';
import { ParticipantList } from '@/components/ParticipantList';
import { LiveTranscript } from '@/components/LiveTranscript';
import { OKRPanel } from '@/components/OKRPanel';
import { ScoringPanel } from '@/components/ScoringPanel';
import { CompetencyPanel } from '@/components/CompetencyPanel';
import { Mic, MicOff, PhoneOff, Sparkles, Timer } from "lucide-react";
import { cn } from '@/lib/utils';
import { Link } from "wouter";

export function MeetingPage() {
  const { 
    isRecording, 
    startRecording, 
    stopRecording, 
    assistantPrompt,
    hasConsented,
    currentUser
  } = useSession();
  
  const [showConsent, setShowConsent] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!hasConsented && currentUser) {
      const timer = setTimeout(() => setShowConsent(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [hasConsented, currentUser]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => setElapsed(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="h-16 border-b flex items-center justify-between px-6 bg-card shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-lg">Tara</span>
          </div>
          <div className="h-6 w-px bg-border mx-2" />
          <div>
            <h1 className="text-sm font-semibold">Q3 Performance Review</h1>
            <p className="text-xs text-muted-foreground">Session ID: #TR-8829</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
            isRecording ? "bg-red-50 text-red-600 border border-red-100" : "bg-muted text-muted-foreground border border-transparent"
          )}>
            <div className={cn("h-2 w-2 rounded-full", isRecording ? "bg-red-500 animate-pulse" : "bg-slate-400")} />
            <span className="font-mono">{formatTime(elapsed)}</span>
          </div>

          <div className="flex items-center gap-2">
             <Button 
               variant={isRecording ? "destructive" : "default"} 
               size="sm"
               onClick={isRecording ? stopRecording : startRecording}
               disabled={!hasConsented}
               className="w-32"
             >
               {isRecording ? (
                 <><MicOff className="h-4 w-4 mr-2" /> Stop Rec</>
               ) : (
                 <><Mic className="h-4 w-4 mr-2" /> Start Rec</>
               )}
             </Button>
             <Link href="/">
               <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                 <PhoneOff className="h-5 w-5" />
               </Button>
             </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 grid grid-cols-12 gap-6 p-6 overflow-hidden h-[calc(100vh-64px)]">
        
        {/* Left Sidebar: Participants & Assistant */}
        <div className="col-span-3 flex flex-col gap-6 h-full overflow-y-auto pb-4">
          <div className="bg-card p-4 rounded-xl border shadow-sm">
            <ParticipantList />
          </div>
          
          <div className="bg-gradient-to-br from-indigo-50 to-white p-5 rounded-xl border border-indigo-100 shadow-sm flex-1">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              <h3 className="font-semibold text-indigo-900 text-sm uppercase tracking-wide">Tara Assistant</h3>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-4 rounded-lg border border-indigo-50 min-h-[100px]">
              <p className="text-indigo-800 text-sm font-medium leading-relaxed">
                "{assistantPrompt}"
              </p>
            </div>
          </div>
        </div>

        {/* Middle: Transcript */}
        <div className="col-span-4 h-full overflow-hidden">
          <LiveTranscript />
        </div>

        {/* Right: Review Panel */}
        <div className="col-span-5 h-full bg-card rounded-xl border shadow-sm flex flex-col overflow-hidden">
          <Tabs defaultValue="okrs" className="flex flex-col h-full">
            <div className="px-4 pt-4 border-b bg-muted/20">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="okrs">OKRs</TabsTrigger>
                <TabsTrigger value="competencies">Competencies</TabsTrigger>
                <TabsTrigger value="scoring">Scoring</TabsTrigger>
              </TabsList>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 bg-muted/5">
              <TabsContent value="okrs" className="mt-0 space-y-4 h-full">
                <OKRPanel />
              </TabsContent>
              
              <TabsContent value="competencies" className="mt-0 h-full">
                <CompetencyPanel />
              </TabsContent>
              
              <TabsContent value="scoring" className="mt-0 h-full">
                <ScoringPanel />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </main>

      <ConsentModal isOpen={showConsent} onClose={() => setShowConsent(false)} />
    </div>
  );
}
