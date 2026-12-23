/** The AI crew of the hero's sequence (D-23), in order of appearance. */
import type { ComponentType } from 'react';
import { BuilderMark, OrchestratorMark, ResearcherMark, type MarkProps } from '@/components/hero/crewMarks';

export interface CrewMember {
  name: string;
  role: string;
  Mark: ComponentType<MarkProps>;
  /** Root note of the entrance sound, in Hz. */
  note: number;
}

export const CREW: CrewMember[] = [
  { name: 'ChatGPT', role: 'The Researcher', Mark: ResearcherMark, note: 329.63 },
  { name: 'Antigravity', role: 'The Orchestrator', Mark: OrchestratorMark, note: 220 },
  { name: 'Claude', role: 'The One in Work', Mark: BuilderMark, note: 293.66 },
];
