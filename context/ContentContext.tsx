'use client';
// live dynamic content provider
import React, { createContext, useContext, useState, useEffect } from 'react';
import { WebsiteContent } from '@/types/content';

export function formatWhatsAppUrl(numberOrUrl?: string, message?: string): string {
  if (!numberOrUrl) return 'https://wa.me/917976119153';
  const trimmed = numberOrUrl.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const digits = trimmed.replace(/[^0-9]/g, '');
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const textQuery = message ? `?text=${encodeURIComponent(message)}` : '';
  const finalDigits = phone || '917976119153';
  return `https://wa.me/${finalDigits}${textQuery}`;
}

export function formatTelUrl(phone?: string): string {
  if (!phone) return 'tel:+917976119153';
  const clean = phone.replace(/[^0-9+]/g, '');
  return `tel:${clean}`;
}

interface ContentContextType {
  content: WebsiteContent | null;
  whatsappLink: string;
  phone: string;
  email: string;
  getWhatsAppUrl: (message?: string) => string;
  refreshContent: () => Promise<void>;
}

const ContentContext = createContext<ContentContextType>({
  content: null,
  whatsappLink: 'https://wa.me/917976119153',
  phone: '+91 79761 19153',
  email: 'Nutrighar2917@gmail.com',
  getWhatsAppUrl: () => 'https://wa.me/917976119153',
  refreshContent: async () => {},
});

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<WebsiteContent | null>(null);

  const refreshContent = async () => {
    // 1. Read from local storage first for fast instant render
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('nutrighar_custom_content');
        if (stored) {
          const localSaved = JSON.parse(stored);
          setContent(localSaved);
        }
      }
    } catch {
      // ignore JSON parse error
    }

    // 2. Fetch authoritative database content from API
    try {
      const res = await fetch(`/api/content?t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.data) {
        setContent(data.data);
        if (typeof window !== 'undefined') {
          localStorage.setItem('nutrighar_custom_content', JSON.stringify(data.data));
        }
      }
    } catch (err) {
      console.error('Failed to fetch website content:', err);
    }
  };

  useEffect(() => {
    refreshContent();

    // Listen to custom content update events across components
    const handleContentUpdate = (e: CustomEvent<WebsiteContent>) => {
      if (e.detail) {
        setContent(e.detail);
      }
    };
    const handleStorageUpdate = (event: StorageEvent) => {
      if (event.key === 'nutrighar_custom_content') void refreshContent();
    };

    window.addEventListener('nutrighar_content_updated' as any, handleContentUpdate as any);
    window.addEventListener('storage', handleStorageUpdate);
    window.addEventListener('focus', refreshContent);
    const refreshTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refreshContent();
    }, 30_000);
    document.addEventListener('visibilitychange', refreshContent);

    return () => {
      window.removeEventListener('nutrighar_content_updated' as any, handleContentUpdate as any);
      window.removeEventListener('storage', handleStorageUpdate);
      window.removeEventListener('focus', refreshContent);
      window.clearInterval(refreshTimer);
      document.removeEventListener('visibilitychange', refreshContent);
    };
  }, []);

  const rawWhatsApp = content?.contact?.whatsapp || content?.footer?.whatsappUrl || '+91 79761 19153';
  const whatsappLink = formatWhatsAppUrl(rawWhatsApp);
  const phone = content?.contact?.phone || '+91 79761 19153';
  const email = content?.contact?.email || 'Nutrighar2917@gmail.com';

  const getWhatsAppUrl = (message?: string) => formatWhatsAppUrl(rawWhatsApp, message);

  return (
    <ContentContext.Provider
      value={{
        content,
        whatsappLink,
        phone,
        email,
        getWhatsAppUrl,
        refreshContent,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  return useContext(ContentContext);
}
