import { useState, useEffect } from 'react';
import { api } from '../services/api';

const FALLBACK = {
  botName: 'Cary',
  tagline: 'Academic Advising AI',
  greeting:
    "Hi! I'm your academic advising assistant. How can I help you today?",
};

let cached = null;

export function useBranding() {
  const [branding, setBranding] = useState(cached || FALLBACK);

  useEffect(() => {
    if (cached) return;
    api
      .getConfig()
      .then((data) => {
        cached = data;
        setBranding(data);
      })
      .catch(() => setBranding(FALLBACK));
  }, []);

  return branding;
}
