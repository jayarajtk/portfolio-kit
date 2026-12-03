import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { PreviewApp, PublishedApp } from './SiteApp';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

const isPreview = new URLSearchParams(window.location.search).get('preview') === '1';

createRoot(root).render(<StrictMode>{isPreview ? <PreviewApp /> : <PublishedApp />}</StrictMode>);
