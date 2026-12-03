import { Download, Eye, Pencil, Upload } from 'lucide-react';
import { useState } from 'react';
import { Notice, type NoticeMessage } from './Notice';
import { ProfilePanel } from './panels/ProfilePanel';
import { SectionList } from './panels/SectionList';
import { TemplatePicker } from './panels/TemplatePicker';
import { ThemePanel } from './panels/ThemePanel';
import { PreviewFrame } from './preview/PreviewFrame';
import { SavedStatus } from './SavedStatus';
import { useEditorStore } from './store';
import { buttonClass, primaryButtonClass } from './ui';

export interface AppActions {
  onDownload?: () => void;
  onImport?: () => void;
  busy?: boolean;
  notice?: NoticeMessage | null;
  onDismissNotice?: () => void;
}

export function App({
  onDownload,
  onImport,
  busy = false,
  notice = null,
  onDismissNotice = () => undefined,
}: AppActions) {
  const content = useEditorStore((s) => s.content);
  const lastSavedAt = useEditorStore((s) => s.lastSavedAt);
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');

  return (
    <div className="flex h-dvh flex-col bg-stone-50 text-stone-900">
      <header className="flex flex-wrap items-center gap-3 border-b border-stone-200 bg-white px-4 py-3">
        <h1 className="text-base font-bold tracking-tight">
          Portfolio <span className="text-indigo-600">Kit</span>
        </h1>
        <SavedStatus savedAt={lastSavedAt} />
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            className={buttonClass}
            onClick={onImport}
            disabled={!onImport || busy}
          >
            <Upload aria-hidden="true" className="h-4 w-4" />
            Import
          </button>
          <button
            type="button"
            className={primaryButtonClass}
            onClick={onDownload}
            disabled={!onDownload || busy}
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            Download my site
          </button>
        </div>
      </header>
      {notice && <Notice notice={notice} onDismiss={onDismissNotice} />}
      <p className="border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-xs text-amber-900">
        Your work is saved in this browser only. Use <strong>Download my site</strong> to keep a
        backup you can import later.
      </p>
      <div
        className="flex border-b border-stone-200 bg-white lg:hidden"
        role="group"
        aria-label="View"
      >
        {(
          [
            ['edit', 'Edit', Pencil],
            ['preview', 'Preview', Eye],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            aria-pressed={mobileView === value}
            onClick={() => setMobileView(value)}
            className={`flex flex-1 items-center justify-center gap-1.5 py-2 text-sm ${
              mobileView === value ? 'border-b-2 border-indigo-600 font-semibold' : 'text-stone-600'
            }`}
          >
            <Icon aria-hidden="true" className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>
      <div className="flex min-h-0 flex-1">
        <aside
          aria-label="Editor"
          // `relative` keeps visually hidden (absolutely positioned) inputs inside this scroll
          // area; without it they stretch the page and leave white space below the editor.
          className={`relative w-full overflow-y-auto border-r border-stone-200 bg-stone-50 lg:block lg:w-[420px] lg:shrink-0 ${
            mobileView === 'edit' ? 'block' : 'hidden'
          }`}
        >
          <TemplatePicker />
          <ThemePanel />
          <ProfilePanel />
          <SectionList />
        </aside>
        <main
          aria-label="Preview"
          className={`min-w-0 flex-1 lg:block ${mobileView === 'preview' ? 'block' : 'hidden'}`}
        >
          <PreviewFrame content={content} />
        </main>
      </div>
    </div>
  );
}
