import { Participant, TranscriptEntry } from "./services/audioAdapter";

export type Role = 'Employee' | 'Manager' | 'HR';

export interface OKR {
  id: string;
  title: string;
  description: string;
  employeeRating: number; // 1-5
  managerRating: number; // 1-5
  evidence: string;
  needsReview: boolean;
}

export interface Competency {
  id: string;
  name: string;
  description: string;
  employeeExample: string; // STAR format
  managerExample: string; // STAR format
}

export interface ActionItem {
  id: string;
  description: string;
  owner: string;
  metric: string;
  deadline: string;
}

export interface SessionState {
  id: string;
  currentUser: {
    name: string;
    role: Role;
    email: string;
  };
  participants: Participant[];
  transcript: TranscriptEntry[];
  isRecording: boolean;
  hasConsented: boolean;
  okrs: OKR[];
  competencies: Competency[];
  actionItems: ActionItem[];
  biasFlags: TranscriptEntry[]; // Subset of transcript with bias
  assistantPrompt: string;
  startTime: number;
}

export const INITIAL_OKRS: OKR[] = [
  {
    id: '1',
    title: 'Increase Q3 Revenue',
    description: 'Achieve $500k in new ARR through outbound sales.',
    employeeRating: 4,
    managerRating: 4,
    evidence: 'Closed 3 enterprise deals totaling $520k.',
    needsReview: false,
  },
  {
    id: '2',
    title: 'Team Enablement',
    description: 'Create and deliver 3 training sessions for new hires.',
    employeeRating: 5,
    managerRating: 3,
    evidence: 'Delivered 3 sessions, but attendance was low.',
    needsReview: true,
  }
];

export const INITIAL_COMPETENCIES: Competency[] = [
  {
    id: 'c1',
    name: 'Communication',
    description: 'Clearly conveys information and ideas.',
    employeeExample: '',
    managerExample: ''
  },
  {
    id: 'c2',
    name: 'Leadership',
    description: 'Influences others towards shared goals.',
    employeeExample: '',
    managerExample: ''
  }
];
