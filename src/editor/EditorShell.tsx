import { useEffect, useId, useRef, useState } from 'react';
import type { Content } from '../content/schema';
import { App } from './App';
import { putAssetWithId } from './assets/db';
import { pruneUnusedAssets } from './assets/usage';
import { exportSite, type ExportResult } from './export/exportSite';
import { applyImport } from './import/applyImport';
import { readImportFile, type ImportResult } from './import/readImportFile';
import type { NoticeMessage } from './Notice';
import { useEditorStore } from './store';

interface EditorShellProps {
  exporter?: (content: Content) => Promise<ExportResult>;
  importer?: (file: File) => Promise<ImportResult>;
}

/** Connects the editor UI to download (and later import), and reports what happened. */
export function EditorShell({
  exporter = exportSite,
  importer = readImportFile,
}: EditorShellProps) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<NoticeMessage | null>(() =>
    useEditorStore.getState().restoreFailed
      ? {
          kind: 'error',
          lines: [
            'Your saved work couldn’t be opened, so the editor started fresh. A copy was kept in this browser, so nothing was deleted.',
          ],
        }
      : null,
  );
  const fileInput = useRef<HTMLInputElement>(null);

  // Files replaced or removed in earlier sessions are cleaned up while no upload can be running.
  useEffect(() => {
    pruneUnusedAssets().catch((error: unknown) => console.warn('Could not tidy uploads', error));
  }, []);
  const fileInputId = useId();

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

  async function onImportFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setNotice(null);
    try {
      const result = await importer(file);
      if (!result.ok) {
        setNotice({ kind: 'error', lines: ['That file could not be imported:', result.error] });
        return;
      }
      if (!window.confirm('Replace everything in the editor with the imported site?')) return;
      await applyImport(result, {
        put: putAssetWithId,
        prune: pruneUnusedAssets,
        replace: (content) => useEditorStore.getState().replaceContent(content),
      });
      setNotice({
        kind: 'success',
        lines: [
          `Imported ${file.name}.`,
          ...(result.missingAssets.length > 0
            ? [`${result.missingAssets.length} file(s) were missing from the zip and were removed.`]
            : []),
        ],
      });
    } catch (error) {
      console.error('Import failed', error);
      setNotice({ kind: 'error', lines: ['That file could not be imported. Please try again.'] });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <label htmlFor={fileInputId} className="sr-only">
        Import file
      </label>
      <input
        ref={fileInput}
        id={fileInputId}
        type="file"
        accept=".zip,.json,application/zip,application/json"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          void onImportFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      <App
        busy={busy}
        notice={notice}
        onDismissNotice={() => setNotice(null)}
        onDownload={() => void onDownload()}
        onImport={() => fileInput.current?.click()}
      />
    </>
  );
}
