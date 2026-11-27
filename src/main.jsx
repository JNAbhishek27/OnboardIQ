import React from 'react';
import { createRoot } from 'react-dom/client';
import flagsmith from '@flagsmith/flagsmith';
import { FlagsmithProvider } from '@flagsmith/flagsmith/react';
import App from './App.jsx';
import './styles.css';

function createUuid() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  if (!window.crypto?.getRandomValues) throw new Error('A secure random generator is unavailable in this browser.');
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function createVisitorIdentity() {
  const storageKey = 'onboardiq_visitor_id';
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored) return stored;
    const id = createUuid();
    window.localStorage.setItem(storageKey, id);
    return id;
  } catch {
    // If storage is blocked, retain one generated identity for this page session.
    return createUuid();
  }
}

const environmentID = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_KEY?.trim();
const visitorID = createVisitorIdentity();

function Root() {
  return <FlagsmithProvider
    flagsmith={flagsmith}
    options={{ environmentID: environmentID || '', identity: visitorID, enableEvents: true }}
  >
    <App visitorID={visitorID} configurationMissing={!environmentID} />
  </FlagsmithProvider>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
