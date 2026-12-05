import { useState, useEffect, useCallback } from 'react';
import { PROFILE_META } from '../data/studioData';

const STORAGE_KEY = 'amit-bedi-inquiry-brief-v1';

/**
 * Persists selected programs/formats for the Inquiry Brief drawer (localStorage
 * wrapped in try/catch for restricted browser contexts) and builds a clean
 * WhatsApp proposal link.
 */
export function useInquiryBrief() {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [justLanded, setJustLanded] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [items]);

  const addItem = useCallback((exhibit, format) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === exhibit.id && i.format === format);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], sessions: next[idx].sessions + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: exhibit.id,
          title: exhibit.title,
          category: exhibit.eyebrow || exhibit.category || 'Program',
          format,
          sessions: 1,
          coverBg: exhibit.coverBg || exhibit.accent || '#193d2e',
        },
      ];
    });
    setJustLanded(true);
    setTimeout(() => setJustLanded(false), 550);
  }, []);

  const updateSessions = useCallback((id, format, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id && item.format === format
            ? { ...item, sessions: item.sessions + delta }
            : item
        )
        .filter((item) => item.sessions > 0)
    );
  }, []);

  const removeItem = useCallback((id, format) => {
    setItems((prev) => prev.filter((item) => !(item.id === id && item.format === format)));
  }, []);

  const clearBrief = useCallback(() => setItems([]), []);

  const hasItem = useCallback(
    (id, format) => items.some((i) => i.id === id && (!format || i.format === format)),
    [items]
  );

  const totalCount = items.reduce((sum, item) => sum + item.sessions, 0);

  const buildWhatsAppUrl = useCallback(
    (senderName, organization, notes) => {
      const lines = [
        `Hello ${PROFILE_META.name}, I explored your Communication Atelier and would like to enquire about:`,
        '',
        ...items.map(
          (item, i) =>
            `${i + 1}. ${item.title} (${item.format}) — ${item.sessions} ${
              item.sessions > 1 ? 'sessions' : 'session'
            }`
        ),
      ];
      if (senderName || organization) {
        lines.push('', `From: ${[senderName, organization].filter(Boolean).join(' · ')}`);
      }
      if (notes) {
        lines.push(`Notes: ${notes}`);
      }
      const text = encodeURIComponent(lines.join('\n'));
      return `https://wa.me/${PROFILE_META.phoneRaw}?text=${text}`;
    },
    [items]
  );

  return {
    items,
    totalCount,
    justLanded,
    addItem,
    updateSessions,
    removeItem,
    clearBrief,
    hasItem,
    buildWhatsAppUrl,
  };
}
