export function nowIso(): string {
  return new Date().toISOString();
}

export function encodeCursor(data: Record<string, unknown>): string {
  return Buffer.from(JSON.stringify(data)).toString('base64url');
}

export function decodeCursor<T>(cursor: string): T | null {
  try {
    const json = Buffer.from(cursor, 'base64url').toString('utf8');
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export function docToData<T>(
  id: string,
  data: FirebaseFirestore.DocumentData | undefined,
): T {
  return { id, ...(data ?? {}) } as T;
}

export function extractHashtags(text: string): string[] {
  const matches = text.match(/#[\w\u00C0-\u024F\u1E00-\u1EFF]+/gi) ?? [];
  return [...new Set(matches.map((t) => t.slice(1).toLowerCase()))];
}

export function extractMentions(text: string): string[] {
  const matches = text.match(/@[a-z0-9_]+/gi) ?? [];
  return [...new Set(matches.map((t) => t.slice(1).toLowerCase()))];
}

export function buildSearchPrefixes(value: string): string[] {
  const normalized = value.trim().toLowerCase();
  const prefixes: string[] = [];
  for (let i = 1; i <= normalized.length && i <= 20; i++) {
    prefixes.push(normalized.slice(0, i));
  }
  return prefixes;
}

export * from './firestore-query.util';
