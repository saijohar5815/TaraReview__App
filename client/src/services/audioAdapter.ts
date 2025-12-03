import Vapi from "@vapi-ai/web";

export interface AudioConfig {
  deviceId?: string;
  echoCancellation?: boolean;
  noiseSuppression?: boolean;
}

export interface AudioSession {
  id: string;
  status: 'connecting' | 'connected' | 'disconnected' | 'failed';
  participants: Participant[];
}

export interface Participant {
  id: string;
  name: string;
  role: 'Employee' | 'Manager' | 'HR';
  status: 'connected' | 'disconnected' | 'speaking' | 'muted';
  hasConsented: boolean;
}

export interface TranscriptEntry {
  id: string;
  timestamp: number;
  speakerId: string;
  speakerName: string;
  text: string;
  isFinal: boolean;
  biasDetected?: {
    type: 'interruption' | 'gendered_language' | 'aggression' | 'dismissal';
    confidence: number;
    suggestion: string;
  };
}

export interface AudioAdapter {
  init: (config?: AudioConfig) => Promise<void>;
  joinSession: (sessionId: string, participant: Partial<Participant>) => Promise<AudioSession>;
  leaveSession: () => Promise<void>;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string>; // Returns recording ID/URI
  captureConsentPhrase: (name: string) => Promise<boolean>;
  uploadArtifact: (blob: Blob, metadata: any) => Promise<boolean>;
  toggleMute: (isMuted: boolean) => void;
  onTranscript: (callback: (entry: TranscriptEntry) => void) => void;
  onStatusChange: (callback: (status: AudioSession['status']) => void) => void;
}

export class VapiAudioAdapter implements AudioAdapter {
  private vapi: Vapi;
  private listeners: ((entry: TranscriptEntry) => void)[] = [];
  private statusListeners: ((status: AudioSession['status']) => void)[] = [];
  private currentSessionId: string | null = null;
  
  // Configuration
  private readonly PUBLIC_KEY = "3d010371-bfdb-4a74-9ac8-a45e035fa9d6";
  private readonly ASSISTANT_ID = "2261f63c-15b9-4d72-8386-e1c4cd6cd63b";

  constructor() {
    this.vapi = new Vapi(this.PUBLIC_KEY);
    this.setupEventListeners();
  }

  private setupEventListeners() {
    this.vapi.on("call-start", () => {
      console.log("Vapi call started");
      this.notifyStatus('connected');
    });

    this.vapi.on("call-end", () => {
      console.log("Vapi call ended");
      this.notifyStatus('disconnected');
    });

    this.vapi.on("speech-start", () => {
      // Could trigger speaking indicator
    });

    this.vapi.on("speech-end", () => {
      // Could stop speaking indicator
    });

    this.vapi.on("message", (message: any) => {
      if (message.type === "transcript" && message.transcriptType === "final") {
        const entry: TranscriptEntry = {
          id: `tr_${Date.now()}`,
          timestamp: Date.now(),
          speakerId: message.role === "assistant" ? "tara" : "user",
          speakerName: message.role === "assistant" ? "Tara AI" : "User",
          text: message.transcript,
          isFinal: true,
          // Note: Bias detection would typically come from a separate analysis stream
          // For now we'll just pass the raw transcript
        };
        this.listeners.forEach(l => l(entry));
      }
    });
    
    this.vapi.on("error", (e) => {
      console.error("Vapi error:", e);
      this.notifyStatus('failed');
    });
  }

  async init(config?: AudioConfig) {
    console.log('Vapi Adapter Initialized', config);
  }

  async joinSession(sessionId: string, participant: Partial<Participant>) {
    console.log(`Joining session ${sessionId} with Vapi`);
    this.notifyStatus('connecting');
    
    try {
      await this.vapi.start(this.ASSISTANT_ID);
      
      this.currentSessionId = sessionId;
      
      return {
        id: sessionId,
        status: 'connected' as const,
        participants: [
          { id: 'p1', name: participant.name || 'User', role: participant.role || 'Employee', status: 'connected', hasConsented: false },
          // In a real app, we'd sync these from the backend
          { id: 'p2', name: 'Tara AI', role: 'HR', status: 'connected', hasConsented: true } 
        ] as Participant[]
      };
    } catch (error) {
      console.error("Failed to join Vapi session:", error);
      this.notifyStatus('failed');
      throw error;
    }
  }

  async leaveSession() {
    console.log('Leaving Vapi session');
    this.vapi.stop();
    this.notifyStatus('disconnected');
  }

  async startRecording() {
    // Vapi handles recording automatically if configured in dashboard
    console.log('Recording marker started');
  }

  async stopRecording() {
    console.log('Recording marker stopped');
    return "rec_vapi_123"; 
  }

  async captureConsentPhrase(name: string) {
    // In a real scenario, we'd listen for specific keywords
    // For now, we simulate success after a short delay
    await new Promise(resolve => setTimeout(resolve, 1000)); 
    return true;
  }

  async uploadArtifact(blob: Blob, metadata: any) {
    console.log('Uploading artifact:', metadata);
    await new Promise(resolve => setTimeout(resolve, 1000));
    return true;
  }

  toggleMute(isMuted: boolean) {
    this.vapi.setMuted(isMuted);
  }

  onTranscript(callback: (entry: TranscriptEntry) => void) {
    this.listeners.push(callback);
  }

  onStatusChange(callback: (status: AudioSession['status']) => void) {
    this.statusListeners.push(callback);
  }

  private notifyStatus(status: AudioSession['status']) {
    this.statusListeners.forEach(l => l(status));
  }
}

export const audioAdapter = new VapiAudioAdapter();
