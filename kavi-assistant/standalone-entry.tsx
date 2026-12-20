import React from 'react';
import { createRoot } from 'react-dom/client';
import { KaviAssistant } from './src/components/KaviAssistant';

/**
 * Standalone build: drop <script src="kavi-assistant.standalone.js"></script> on ANY page.
 * Optional config before the script:  <script>window.KAVI_CONFIG={apiBase:"https://your-api.example.com"}</script>
 */
const cfg = ((window as unknown as { KAVI_CONFIG?: { apiBase?: string; teaser?: string } }).KAVI_CONFIG) || {};
function mount() {
  if (document.querySelector('[data-kavi-host]')) return;
  const host = document.createElement('div');
  host.setAttribute('data-kavi-host', '');
  document.body.appendChild(host);
  createRoot(host).render(<KaviAssistant apiBase={cfg.apiBase ?? ''} teaser={cfg.teaser} />);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
