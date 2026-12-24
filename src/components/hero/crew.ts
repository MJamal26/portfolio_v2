/** The AI crew of the hero's sequence (D-23), in order of appearance. */
import type { ComponentType } from 'react';
import { BuilderShape, OrchestratorShape, ResearcherShape, type ShapePaint } from '@/components/hero/crewMarks';

export interface CrewMember {
  name: string;
  role: string;
  Shape: ComponentType<ShapePaint>;
  /** Root note of the entrance sound, in Hz. */
  note: number;
}

export const CREW: CrewMember[] = [
  { name: 'ChatGPT', role: 'The Researcher', Shape: ResearcherShape, note: 329.63 },
  { name: 'Antigravity', role: 'The Orchestrator', Shape: OrchestratorShape, note: 220 },
  { name: 'Claude', role: 'The One in Work', Shape: BuilderShape, note: 293.66 },
];
