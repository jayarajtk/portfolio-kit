import { Monitor, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Content } from '../../content/schema';
import {
  isPreviewReadyMessage,
  PREVIEW_UPDATE,
  type PreviewUpdateMessage,
} from '../../shared/messages';
import { useAssetUrls } from './useAssetUrls';

const DEBOUNCE_MS = 150;

export function PreviewFrame({ content }: { content: Content }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const assetUrls = useAssetUrls(content);
  const latest = useRef<PreviewUpdateMessage>({ type: PREVIEW_UPDATE, content, assetUrls });
  useEffect(() => {
    latest.current = { type: PREVIEW_UPDATE, content, assetUrls };
  }, [content, assetUrls]);

  useEffect(() => {
    const origin = window.location.origin;
    function onMessage(event: MessageEvent) {
      const target = frame.current?.contentWindow;
      if (!target || event.source !== target || event.origin !== origin) return;
      if (!isPreviewReadyMessage(event.data)) return;
      setReady(true);
      target.postMessage(latest.current, origin);
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      frame.current?.contentWindow?.postMessage(
        { type: PREVIEW_UPDATE, content, assetUrls },
        window.location.origin,
      );
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [ready, content, assetUrls]);

  const toggle = (value: typeof device, label: string, Icon: typeof Monitor) => (
    <button
      type="button"
      aria-pressed={device === value}
      onClick={() => setDevice(value)}
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-sm ${
        device === value ? 'bg-white font-semibold text-stone-900 shadow-sm' : 'text-stone-600'
      }`}
    >
      <Icon aria-hidden="true" className="h-4 w-4" />
      {label}
    </button>
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex justify-center border-b border-stone-200 bg-stone-100 py-2">
        <div className="inline-flex rounded-lg bg-stone-200 p-1">
          {toggle('desktop', 'Desktop', Monitor)}
          {toggle('mobile', 'Mobile', Smartphone)}
        </div>
      </div>
      <div className="flex flex-1 justify-center overflow-hidden bg-stone-100">
        <iframe
          ref={frame}
          title="Site preview"
          src="site/index.html?preview=1"
          style={{ width: device === 'mobile' ? '390px' : '100%' }}
          className="h-full border-0 bg-white shadow-lg transition-[width]"
        />
      </div>
    </div>
  );
}
