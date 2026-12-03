import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EditorShell } from './EditorShell';
import { useEditorStore } from './store';
import { resetEditorStore } from './testUtils';

beforeEach(resetEditorStore);

describe('EditorShell download', () => {
  it('passes the current content to the exporter', async () => {
    const exporter = vi.fn(async () => ({
      ok: true as const,
      blob: new Blob(),
      fileName: 'x.zip',
    }));
    render(<EditorShell exporter={exporter} />);
    await userEvent.click(screen.getByRole('button', { name: 'Download my site' }));
    expect(exporter).toHaveBeenCalledWith(useEditorStore.getState().content);
    expect(await screen.findByRole('status', { name: 'Notice' })).toHaveTextContent(/x\.zip/);
  });

  it('shows export errors to the person', async () => {
    const exporter = async () => ({ ok: false as const, errors: ['profile.name: Too long'] });
    render(<EditorShell exporter={exporter} />);
    await userEvent.click(screen.getByRole('button', { name: 'Download my site' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('profile.name: Too long');
  });

  it('shows a message when the exporter throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const exporter = async () => {
      throw new Error('network down');
    };
    render(<EditorShell exporter={exporter} />);
    await userEvent.click(screen.getByRole('button', { name: 'Download my site' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not be created/i);
  });
});
