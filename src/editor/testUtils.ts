import { STORAGE_KEY, useEditorStore } from './store';

/** Puts the shared editor store back to the developer sample between tests. */
export function resetEditorStore() {
  localStorage.removeItem(STORAGE_KEY);
  useEditorStore.getState().loadSample('developer');
}
