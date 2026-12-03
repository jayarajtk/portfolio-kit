import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EditorShell } from './EditorShell';
import { useEditorStore } from './store';
import { resetEditorStore } from './testUtils';

beforeEach(resetEditorStore);
afterEach(() => {
  vi.restoreAllMocks();
});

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

describe('EditorShell import', () => {
  const imported = {
    ...useEditorStore.getState().content,
    profile: { ...useEditorStore.getState().content.profile, name: 'Imported Person' },
  };
  const okImporter = async () => ({
    ok: true as const,
    content: imported,
    assets: [],
    missingAssets: [],
  });

  it('replaces the content after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<EditorShell importer={okImporter} />);
    await userEvent.upload(
      screen.getByLabelText('Import file'),
      new File(['x'], 'site.zip', { type: 'application/zip' }),
    );
    expect(await screen.findByRole('status', { name: 'Notice' })).toHaveTextContent(/Imported/);
    expect(useEditorStore.getState().content.profile.name).toBe('Imported Person');
  });

  it('leaves current work untouched when the person cancels', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<EditorShell importer={okImporter} />);
    await userEvent.upload(screen.getByLabelText('Import file'), new File(['x'], 'site.zip'));
    expect(useEditorStore.getState().content.profile.name).toBe('Alex Rivera');
  });

  it('shows the import error and leaves current work untouched', async () => {
    const importer = async () => ({ ok: false as const, error: "The file isn't valid JSON." });
    render(<EditorShell importer={importer} />);
    await userEvent.upload(screen.getByLabelText('Import file'), new File(['x'], 'content.json'));
    expect(await screen.findByRole('alert')).toHaveTextContent("The file isn't valid JSON.");
    expect(useEditorStore.getState().content.profile.name).toBe('Alex Rivera');
  });
});

describe('EditorShell restore notice', () => {
  it('tells the person when saved work could not be read', () => {
    useEditorStore.setState({ restoreFailed: true });
    render(<EditorShell />);
    expect(screen.getByRole('alert')).toHaveTextContent(/couldn.t be opened/i);
    useEditorStore.setState({ restoreFailed: false });
  });
});
