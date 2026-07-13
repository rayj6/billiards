import * as admin from 'firebase-admin';
import { FirebaseService } from '../../firebase/firebase.service';
import { decodeCursor, docToData, encodeCursor } from './index';

export type MemoryFilter = {
  field: string;
  op: '==' | '>=' | '<=' | 'in';
  value: unknown;
};

function matchesFilter(
  record: Record<string, unknown>,
  filter: MemoryFilter,
): boolean {
  const value = record[filter.field];
  switch (filter.op) {
    case '==':
      return value === filter.value;
    case '>=':
      return (
        typeof value === 'string' &&
        typeof filter.value === 'string' &&
        value >= filter.value
      );
    case '<=':
      return (
        typeof value === 'string' &&
        typeof filter.value === 'string' &&
        value <= filter.value
      );
    case 'in':
      return Array.isArray(filter.value) && filter.value.includes(value);
    default:
      return true;
  }
}

export function applyMemoryFilters<T extends object>(
  items: T[],
  filters: MemoryFilter[],
): T[] {
  if (filters.length === 0) return items;
  return items.filter((item) =>
    filters.every((filter) =>
      matchesFilter(item as Record<string, unknown>, filter),
    ),
  );
}

export async function paginatedMemoryQuery<T extends object>({
  firebase,
  collection,
  filters,
  orderField,
  orderDirection = 'desc',
  limit,
  cursor,
  overfetchMultiplier = 5,
}: {
  firebase: FirebaseService;
  collection: string;
  filters: MemoryFilter[];
  orderField: string;
  orderDirection?: 'asc' | 'desc';
  limit: number;
  cursor?: string;
  overfetchMultiplier?: number;
}): Promise<{ items: T[]; hasMore: boolean; nextCursor?: string }> {
  const overfetch = Math.min(
    Math.max(limit * overfetchMultiplier, limit + 1),
    200,
  );

  let query: admin.firestore.Query = firebase
    .collection(collection)
    .orderBy(orderField, orderDirection)
    .limit(overfetch);

  const decoded = cursor ? decodeCursor<Record<string, string>>(cursor) : null;
  if (decoded?.[orderField]) {
    query = query.startAfter(decoded[orderField]);
  }

  const snapshot = await query.get();
  const filtered = applyMemoryFilters(
    snapshot.docs.map((doc) => docToData<T>(doc.id, doc.data())),
    filters,
  );

  const hasMore = filtered.length > limit;
  const items = filtered.slice(0, limit);

  return {
    items,
    hasMore,
    nextCursor:
      hasMore && items.length > 0
        ? encodeCursor({
            [orderField]: String(
              (items[items.length - 1] as Record<string, unknown>)[orderField],
            ),
          })
        : undefined,
  };
}
