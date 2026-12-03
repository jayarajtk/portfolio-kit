import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Hero3D } from './Hero3D';
import { stubWebGLAvailable } from './testUtils';

vi.mock('./HeroCanvas', () => ({
  default: () => <canvas data-testid="scene-canvas" />,
}));

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Hero3D layering', () => {
  it('keeps the static glow under the canvas so the hero is never blank while a scene loads', async () => {
    stubWebGLAvailable();
    render(<Hero3D templateId="business" theme={{ accent: '#1d4ed8', mode: 'light' }} />);
    expect(await screen.findByTestId('scene-canvas')).toBeInTheDocument();
    expect(screen.getByTestId('hero-fallback')).toBeInTheDocument();
  });
});
