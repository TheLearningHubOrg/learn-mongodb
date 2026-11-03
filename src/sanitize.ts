// Input hygiene for anything that ends up inside a MongoDB filter or update.

// Escape regex metacharacters so user text matches literally.
// Without this, ?search=.* matches everything and (a+)+$ can pin a CPU core.
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Query-string values can arrive as arrays (?a=1&a=2). Accept only one plain string.
export function queryString(value: unknown, maxLength = 100): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLength) : undefined;
}

// Stages and operators the public aggregation sandbox refuses: they write data
// ($out, $merge) or run server-side JavaScript ($function, $accumulator, $where).
const FORBIDDEN_PIPELINE_KEYS = new Set(['$out', '$merge', '$function', '$accumulator', '$where']);

// Returns the first forbidden key found anywhere in the pipeline, or null.
export function findForbiddenPipelineKey(value: unknown): string | null {
  if (Array.isArray(value)) {
    for (const item of value) {
      const hit = findForbiddenPipelineKey(item);
      if (hit) return hit;
    }
    return null;
  }
  if (value && typeof value === 'object') {
    for (const [key, inner] of Object.entries(value)) {
      if (FORBIDDEN_PIPELINE_KEYS.has(key)) return key;
      const hit = findForbiddenPipelineKey(inner);
      if (hit) return hit;
    }
  }
  return null;
}

// Fields a client may change with PUT /api/users/:id.
export const UPDATABLE_USER_FIELDS = [
  'firstName',
  'lastName',
  'age',
  'gender',
  'department',
  'salary',
  'tags',
  'address',
  'phoneNumber',
  'isActive'
] as const;

// Copy only allow-listed, non-operator keys. A body such as
// { "$unset": { "email": 1 } } or { "_id": "..." } is dropped instead of reaching the database.
export function pickUpdatable(body: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) return out;
  for (const key of UPDATABLE_USER_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      out[key] = (body as Record<string, unknown>)[key];
    }
  }
  return out;
}
