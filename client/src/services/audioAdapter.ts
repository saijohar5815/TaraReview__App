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

// Mock implementation
export class MockAudioAdapter implements AudioAdapter {
  private listeners: ((entry: TranscriptEntry) => void)[] = [];
  private statusListeners: ((status: AudioSession['status']) => void)[] = [];
  private interval: NodeJS.Timeout | null = null;

  async init(config?: AudioConfig) {
    console.log('Audio Adapter Initialized', config);
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  async joinSession(sessionId: string, participant: Partial<Participant>) {
    console.log(`Joining session ${sessionId} as ${participant.name}`);
    await new Promise(resolve => setTimeout(resolve, 800));
    this.notifyStatus('connected');
    
    // Start simulated transcript stream
    this.startSimulation();
    
    return {
      id: sessionId,
      status: 'connected' as const,
      participants: [
        { id: 'p1', name: 'Current User', role: participant.role || 'Employee', status: 'connected', hasConsented: false },
        { id: 'p2', name: 'Sarah Manager', role: 'Manager', status: 'connected', hasConsented: true },
        { id: 'p3', name: 'David HR', role: 'HR', status: 'connected', hasConsented: true }
      ] as Participant[]
    };
  }

  async leaveSession() {
    console.log('Leaving session');
    this.notifyStatus('disconnected');
    if (this.interval) clearInterval(this.interval);
  }

  async startRecording() {
    console.log('Recording started');
  }

  async stopRecording() {
    console.log('Recording stopped');
    return "rec_123456789";
  }

  async captureConsentPhrase(name: string) {
    console.log(`Capturing consent phrase for ${name}`);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate speaking time
    return true;
  }

  async uploadArtifact(blob: Blob, metadata: any) {
    console.log('Uploading artifact:', metadata);
    await new Promise(resolve => setTimeout(resolve, 1000));
    return true;
  }

  toggleMute(isMuted: boolean) {
    console.log(`Microphone ${isMuted ? 'muted' : 'unmuted'}`);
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

  private startSimulation() {
    const mockDialogue = [
      { speaker: 'Sarah Manager', text: "Hi everyone, thanks for joining. Let's get started with the review." },
      { speaker: 'David HR', text: "I'm here to document the process. Please proceed." },
      { speaker: 'Current User', text: "Thanks Sarah. I've prepared my self-assessment." },
      { speaker: 'Sarah Manager', text: "Great. Looking at your OKRs, you hit 120% on the sales target. That's impressive." },
      { speaker: 'Sarah Manager', text: "However, I feel you were a bit aggressive in the team meetings.", bias: { type: 'aggression', suggestion: 'Consider rephrasing: "passionate" or "assertive" instead of aggressive.' } },
    ];

    let index = 0;
    this.interval = setInterval(() => {
      if (index >= mockDialogue.length) {
        // Loop or stop? Let's loop for activity
        index = 0;
      }
      const line = mockDialogue[index];
      const entry: TranscriptEntry = {
        id: `tr_${Date.now()}`,
        timestamp: Date.now(),
        speakerId: line.speaker === 'Current User' ? 'p1' : line.speaker === 'Sarah Manager' ? 'p2' : 'p3',
        speakerName: line.speaker,
        text: line.text,
        isFinal: true,
        biasDetected: line.bias ? {
          type: line.bias.type as any,
          confidence: 0.85,
          suggestion: line.bias.suggestion
        } : undefined
      };
      
      this.listeners.forEach(l => l(entry));
      index++;
    }, 5000);
  }
}

export const audioAdapter = new MockAudioAdapter();
