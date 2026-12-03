import { lazy, Suspense, useState } from 'react';
import type { TemplateId, Theme } from '../../content/schema';
import { HeroFallback } from '../HeroFallback';
import { chooseHeroMode, detectWebGL, prefersReducedMotion } from './heroMode';
import { SceneErrorBoundary } from './SceneErrorBoundary';

const HeroCanvas = lazy(() => import('./HeroCanvas'));

interface Hero3DProps {
  templateId: TemplateId;
  theme: Theme;
}

export function Hero3D({ templateId, theme }: Hero3DProps) {
  const [mode] = useState(() =>
    chooseHeroMode({ reducedMotion: prefersReducedMotion(), webgl: detectWebGL() }),
  );
  if (mode === 'fallback') return <HeroFallback />;
  // The glow stays underneath the transparent canvas, so the hero is never blank while
  // three.js and the scene download, and the scene sits on a soft accent-coloured backdrop.
  return (
    <>
      <HeroFallback />
      <SceneErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <HeroCanvas key={templateId} templateId={templateId} theme={theme} />
        </Suspense>
      </SceneErrorBoundary>
    </>
  );
}
