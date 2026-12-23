import type { ComponentType } from 'react';
import type { Project } from '@/data/projects';
import { BrowserFrame } from '@/components/devices/BrowserFrame';
import { PhoneFrame } from '@/components/devices/PhoneFrame';
import { cn } from '@/lib/utils';
import { SafeCommuteScreen, SelfSyncScreen, StorefrontScreen, WeatherScreen } from './screens';

interface PreviewEntry {
  Screen: ComponentType;
  /** What the illustration shows, for screen readers. */
  label: string;
  /** Address bar text for browser previews. */
  address?: string;
}

const PREVIEWS: Record<string, PreviewEntry> = {
  'self-sync': { Screen: SelfSyncScreen, label: 'Illustration of the Self-Sync food scan screen with a nutrition breakdown' },
  'safe-commute': { Screen: SafeCommuteScreen, label: 'Illustration of a Safe Commute trip on a map' },
  'e-commerce': {
    Screen: StorefrontScreen,
    label: 'Illustration of the storefront with search, category filters, products and checkout progress',
    address: 'shop.example',
  },
  'weather-now': { Screen: WeatherScreen, label: 'Illustration of the Weather Now forecast for the current location' },
};

interface ProjectPreviewProps {
  project: Project;
  /** Plays the screen's idle loops without a hover (in view on touch, the floating preview). */
  active?: boolean;
  className?: string;
}

/** The project's illustrative screen inside the right device frame. */
export function ProjectPreview({ project, active = false, className }: ProjectPreviewProps) {
  const entry = PREVIEWS[project.id];
  if (!entry) return null;
  const { Screen, label, address } = entry;

  // display: contents, so the wrapper only scopes `data-preview-active` and leaves layout alone.
  return (
    <div className="contents" data-preview-active={active ? 'true' : undefined}>
      {project.deviceType === 'browser' ? (
        <BrowserFrame label={label} address={address ?? ''} className={className}>
          <Screen />
        </BrowserFrame>
      ) : (
        <PhoneFrame label={label} className={cn('w-full', className)}>
          <Screen />
        </PhoneFrame>
      )}
    </div>
  );
}
