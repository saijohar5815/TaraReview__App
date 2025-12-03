import React from 'react';
import { useSession } from '@/context/SessionContext';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, User, Radio } from "lucide-react";
import { cn } from "@/lib/utils";

export function ParticipantList() {
  const { participants, currentUser } = useSession();

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Manager': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'HR': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-1">Participants</h3>
      <div className="space-y-2">
        {participants.map((participant) => (
          <div 
            key={participant.id} 
            className={cn(
              "flex items-center justify-between p-3 rounded-lg border bg-card transition-all",
              participant.status === 'speaking' ? "border-primary/50 shadow-sm ring-1 ring-primary/20" : "border-border/50"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar className="h-10 w-10 border-2 border-background">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${participant.name}`} />
                  <AvatarFallback>{getInitials(participant.name)}</AvatarFallback>
                </Avatar>
                {participant.status === 'connected' && (
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background"></span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{participant.name}</span>
                  {participant.name === currentUser?.name && (
                    <span className="text-xs text-muted-foreground">(You)</span>
                  )}
                </div>
                <Badge variant="outline" className={cn("text-[10px] h-5 px-1.5 font-normal mt-0.5", getRoleColor(participant.role))}>
                  {participant.role}
                </Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
               {!participant.hasConsented && (
                  <div className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" title="Consent pending" />
               )}
               {participant.status === 'speaking' ? (
                 <Radio className="h-4 w-4 text-primary animate-pulse" />
               ) : (
                 <div className="h-4 w-4" /> // Spacer
               )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
