import { useState, useEffect, useCallback, useRef } from 'react';
import { PROFILE_META } from '../data/studioData';

const STORAGE_KEY = 'amit-bedi-inquiry-brief-v1';

function readStoredBrief() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i) => i && typeof i.id === 'string' && typeof i.format === 'string' && i.sessions > 0
    );
  } catch {
    return [];
  }
}

export function useInquiryBrief() {
  const [items, setItems] = useState(readStoredBrief);
  const [justLanded, setJustLanded] = useState(false);
  const popTimerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private browsing restrictions
    }
  }, [items]);

  useEffect(() => {
    return () => {
      if (popTimerRef.current) clearTimeout(popTimerRef.current);
    };
  }, []);

  const addItem = useCallback((program, format) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === program.id && i.format === format);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], sessions: next[idx].sessions + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: program.id,
          title: program.title,
          category: program.eyebrow || program.category || 'Program',
          format,
          sessions: 1,
          coverBg: program.coverBg || program.accent || '#183c2d',
        },
      ];
    });
    setJustLanded(true);
    if (popTimerRef.current) clearTimeout(popTimerRef.current);
    popTimerRef.current = setTimeout(() => setJustLanded(false), 550);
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

  const getItemSessions = useCallback(
    (id, format) => {
      if (!format) return 0;
      const found = items.find((i) => i.id === id && i.format === format);
      return found ? found.sessions : 0;
    },
    [items]
  );

  const totalCount = items.reduce((sum, item) => sum + item.sessions, 0);

  const buildSummaryText = useCallback(
    (senderName = '', organization = '', notes = '') => {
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
      const fromParts = [senderName.trim(), organization.trim()].filter(Boolean);
      if (fromParts.length) {
        lines.push('', `From: ${fromParts.join(' · ')}`);
      }
      if (notes.trim()) {
        lines.push(`Notes: ${notes.trim()}`);
      }
      return lines.join('\n');
    },
    [items]
  );

  const buildWhatsAppUrl = useCallback(
    (senderName, organization, notes) => {
      const text = encodeURIComponent(buildSummaryText(senderName, organization, notes));
      return `https://wa.me/${PROFILE_META.whatsappRaw}?text=${text}`;
    },
    [buildSummaryText]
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
    getItemSessions,
    buildSummaryText,
    buildWhatsAppUrl,
  };
}