import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { EditorShell } from './EditorShell';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <EditorShell />
  </StrictMode>,
);
