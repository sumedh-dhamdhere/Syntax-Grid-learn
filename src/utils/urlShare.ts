import type { CodeBundle } from '../data/curriculumData';

export interface SharedPlaygroundPayload {
  title: string;
  code: CodeBundle;
}

export function encodePlaygroundShare(payload: SharedPlaygroundPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function decodePlaygroundShare(hash: string): SharedPlaygroundPayload | null {
  try {
    const cleaned = hash.replace(/^#/, '');
    if (!cleaned.startsWith('pg=')) return null;
    const encoded = cleaned.slice(3);
    if (!encoded) return null;
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<SharedPlaygroundPayload>;
    if (
      parsed &&
      typeof parsed.title === 'string' &&
      parsed.code &&
      typeof parsed.code.html === 'string' &&
      typeof parsed.code.css === 'string' &&
      typeof parsed.code.js === 'string'
    ) {
      return {
        title: parsed.title,
        code: {
          html: parsed.code.html,
          css: parsed.code.css,
          js: parsed.code.js,
        },
      };
    }
    return null;
  } catch {
    return null;
  }
}
