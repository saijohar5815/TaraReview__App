import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  Participant, 
  TranscriptEntry, 
  audioAdapter, 
  AudioSession 
} from '@/services/audioAdapter';
import { 
  Role, 
  OKR, 
  Competency, 
  ActionItem, 
  INITIAL_OKRS, 
  INITIAL_COMPETENCIES 
} from '@/types';
import { useToast } from '@/hooks/use-toast';

interface SessionContextType {
  currentUser: { name: string; role: Role; email: string } | null;
  setCurrentUser: (user: { name: string; role: Role; email: string }) => void;
  participants: Participant[];
  transcript: TranscriptEntry[];
  okrs: OKR[];
  competencies: Competency[];
  actionItems: ActionItem[];
  isRecording: boolean;
  hasConsented: boolean;
  assistantPrompt: string;
  sessionId: string | null;
  
  joinSession: (id: string, name: string, role: Role) => Promise<void>;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<void>;
  toggleMute: () => void;
  grantConsent: () => Promise<void>;
  updateOKR: (id: string, updates: Partial<OKR>) => void;
  addTranscriptEntry: (entry: TranscriptEntry) => void;
  isConnected: boolean;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<{ name: string; role: Role; email: string } | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [okrs, setOkrs] = useState<OKR[]>(INITIAL_OKRS);
  const [competencies, setCompetencies] = useState<Competency[]>(INITIAL_COMPETENCIES);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [hasConsented, setHasConsented] = useState(false);
  const [assistantPrompt, setAssistantPrompt] = useState("Waiting for all participants to join...");
  const [isConnected, setIsConnected] = useState(false);
  const { toast } = useToast();

  // Listen to audio adapter events
  useEffect(() => {
    audioAdapter.onTranscript((entry) => {
      setTranscript(prev => [...prev, entry]);
      
      // Simple mock logic to update assistant prompt based on keywords
      if (entry.text.includes("sales")) {
        setAssistantPrompt("Ask for specific metrics regarding the sales targets.");
      } else if (entry.text.includes("aggressive")) {
        setAssistantPrompt("Bias detected. Suggest focusing on specific behaviors rather than personality traits.");
      }
    });

    audioAdapter.onStatusChange((status) => {
      setIsConnected(status === 'connected');
      if (status === 'disconnected') {
        toast({
          title: "Disconnected",
          description: "You have lost connection to the audio session.",
          variant: "destructive"
        });
      }
    });
  }, [toast]);

  const joinSession = async (id: string, name: string, role: Role) => {
    const session = await audioAdapter.joinSession(id, { name, role });
    setSessionId(session.id);
    setParticipants(session.participants);
    setCurrentUser({ name, role, email: '' }); // mocking email
    setAssistantPrompt("Session started. Please confirm consent to begin recording.");
  };

  const grantConsent = async () => {
    if (!currentUser) return;
    const success = await audioAdapter.captureConsentPhrase(currentUser.name);
    if (success) {
      setHasConsented(true);
      setParticipants(prev => prev.map(p => 
        p.name === currentUser.name ? { ...p, hasConsented: true } : p
      ));
      toast({ title: "Consent Recorded", description: "You have consented to the session." });
    }
  };

  const startRecording = async () => {
    await audioAdapter.startRecording();
    setIsRecording(true);
    setAssistantPrompt("Recording active. Begin by reviewing the first OKR.");
  };

  const stopRecording = async () => {
    await audioAdapter.stopRecording();
    setIsRecording(false);
    setAssistantPrompt("Session paused.");
  };

  const toggleMute = () => {
    // In a real app we'd track local mute state
    audioAdapter.toggleMute(true); // simplistic toggle
  };

  const updateOKR = (id: string, updates: Partial<OKR>) => {
    setOkrs(prev => prev.map(okr => okr.id === id ? { ...okr, ...updates } : okr));
  };

  const addTranscriptEntry = (entry: TranscriptEntry) => {
    setTranscript(prev => [...prev, entry]);
  };

  return (
    <SessionContext.Provider value={{
      currentUser,
      setCurrentUser,
      participants,
      transcript,
      okrs,
      competencies,
      actionItems,
      isRecording,
      hasConsented,
      assistantPrompt,
      sessionId,
      joinSession,
      startRecording,
      stopRecording,
      toggleMute,
      grantConsent,
      updateOKR,
      addTranscriptEntry,
      isConnected
    }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
