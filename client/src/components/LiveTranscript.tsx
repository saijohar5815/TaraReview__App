import React, { useEffect, useRef } from 'react';
import { useSession } from '@/context/SessionContext';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

export function LiveTranscript() {
  const { transcript, participants } = useSession();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [transcript]);

  const getParticipantName = (id: string) => {
    const p = participants.find(p => p.id === id);
    return p ? p.name : "Unknown";
  };

  const getParticipantInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="flex flex-col h-full bg-card rounded-xl border shadow-sm overflow-hidden">
      <div className="p-4 border-b bg-muted/30 flex justify-between items-center">
        <h3 className="font-semibold font-heading text-lg">Live Transcript</h3>
        <Badge variant="outline" className="bg-background font-mono text-xs">
          {transcript.length} entries
        </Badge>
      </div>
      
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-6">
          {transcript.length === 0 && (
            <div className="text-center text-muted-foreground py-10 italic">
              Waiting for conversation to start...
            </div>
          )}
          
          {transcript.map((entry) => (
            <div key={entry.id} className="flex gap-3 group">
              <Avatar className="h-8 w-8 mt-1 border border-border">
                <AvatarFallback className="text-xs bg-muted text-muted-foreground">
                  {getParticipantInitials(entry.speakerName)}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-1">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-muted-foreground">{entry.speakerName}</span>
                  <span className="text-[10px] text-muted-foreground/50">{new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                
                <div className={cn(
                  "text-sm leading-relaxed p-3 rounded-lg rounded-tl-none",
                  entry.biasDetected ? "bg-amber-50/50 border border-amber-100" : "bg-muted/30"
                )}>
                  {entry.text}
                  
                  {entry.biasDetected && (
                    <div className="mt-2 pt-2 border-t border-amber-100/50">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                        <div className="space-y-1 w-full">
                          <p className="text-xs font-medium text-amber-700">
                            Bias Detected: {entry.biasDetected.type.replace('_', ' ')}
                          </p>
                          <p className="text-xs text-amber-600/80">
                            Suggestion: "{entry.biasDetected.suggestion}"
                          </p>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 text-[10px] text-amber-700 hover:text-amber-800 hover:bg-amber-100 px-2 -ml-2 mt-1"
                          >
                            <RefreshCw className="h-3 w-3 mr-1" />
                            Rephrase
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function Badge({ children, variant, className }: { children: React.ReactNode, variant?: string, className?: string }) {
    return <div className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2", className)}>{children}</div>
}
