import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Hero3D } from './Hero3D';
import { stubWebGLAvailable } from './testUtils';
import { SceneErrorBoundary } from './SceneErrorBoundary';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Hero3D', () => {
  it('renders the fallback when WebGL is unavailable', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    render(<Hero3D templateId="developer" theme={{ accent: '#22d3ee', mode: 'dark' }} />);
    expect(screen.getByTestId('hero-fallback')).toBeInTheDocument();
    expect(document.querySelector('canvas')).toBeNull();
  });

  it('renders the fallback when reduced motion is requested', () => {
    stubWebGLAvailable();
    vi.stubGlobal(
      'matchMedia',
      (query: string) => ({ matches: query.includes('reduce'), media: query }) as MediaQueryList,
    );
    render(<Hero3D templateId="educator" theme={{ accent: '#b45309', mode: 'light' }} />);
    expect(screen.getByTestId('hero-fallback')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});

describe('SceneErrorBoundary', () => {
  it('renders the fallback when a scene throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    // React reports caught render errors to window in development; keep the test output clean.
    const silence = (event: ErrorEvent) => event.preventDefault();
    window.addEventListener('error', silence);
    function Broken(): never {
      throw new Error('scene failed');
    }
    render(
      <SceneErrorBoundary fallback={<p>fallback shown</p>}>
        <Broken />
      </SceneErrorBoundary>,
    );
    expect(screen.getByText('fallback shown')).toBeInTheDocument();
    window.removeEventListener('error', silence);
  });
});
