import { Canvas } from '@react-three/fiber';
import { lazy, Suspense, useRef, type ComponentType, type LazyExoticComponent } from 'react';
import type { TemplateId, Theme } from '../../content/schema';
import { TEMPLATES } from '../../templates/registry';
import type { SceneProps } from '../../templates/types';
import { qualityFor } from './heroMode';
import { useInView } from './useInView';

/** One lazy component per template, created once so React keeps scene state between renders. */
const SCENES = Object.fromEntries(
  TEMPLATES.map((template) => [template.id, lazy(template.loadScene)]),
) as Record<TemplateId, LazyExoticComponent<ComponentType<SceneProps>>>;

interface HeroCanvasProps {
  templateId: TemplateId;
  theme: Theme;
}

/** Loaded lazily so three.js stays out of the page's first chunk. */
export default function HeroCanvas({ templateId, theme }: HeroCanvasProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapper);
  const Scene = SCENES[templateId];
  const quality = qualityFor(window.innerWidth);

  return (
    <div ref={wrapper} aria-hidden="true" className="absolute inset-0">
      <Canvas
        dpr={[1, 2]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <Scene accent={theme.accent} mode={theme.mode} quality={quality} />
        </Suspense>
      </Canvas>
    </div>
  );
}
