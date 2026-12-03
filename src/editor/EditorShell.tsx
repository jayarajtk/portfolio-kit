import { useState } from 'react';
import type { Content } from '../content/schema';
import { App } from './App';
import { exportSite, type ExportResult } from './export/exportSite';
import type { NoticeMessage } from './Notice';
import { useEditorStore } from './store';

interface EditorShellProps {
  exporter?: (content: Content) => Promise<ExportResult>;
}

/** Connects the editor UI to download (and later import), and reports what happened. */
export function EditorShell({ exporter = exportSite }: EditorShellProps) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  async function onDownload() {
    setBusy(true);
    setNotice(null);
    try {
      const result = await exporter(useEditorStore.getState().content);
      setNotice(
        result.ok
          ? {
              kind: 'success',
              lines: [
                `Downloaded ${result.fileName}. Unzip it and upload the folder to a host such as Netlify Drop — the README inside explains how.`,
              ],
            }
          : { kind: 'error', lines: ['Your site could not be downloaded yet:', ...result.errors] },
      );
    } catch (error) {
      console.error('Export failed', error);
      setNotice({
        kind: 'error',
        lines: ['Your site could not be created. Check your connection and try again.'],
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <App
      busy={busy}
      notice={notice}
      onDismissNotice={() => setNotice(null)}
      onDownload={() => void onDownload()}
    />
  );
}
