import { contentSchema, CURRENT_SCHEMA_VERSION, type Content } from './schema';

export type ParseResult = { ok: true; content: Content } | { ok: false; errors: string[] };

export const NEWER_VERSION_MESSAGE = 'This file was made with a newer version of Portfolio Kit.';

type Migration = (input: Record<string, unknown>) => Record<string, unknown>;

/**
 * Migration from version N to N + 1 lives at index N. Version 1 is the first format, so the
 * chain is empty; append a function here whenever CURRENT_SCHEMA_VERSION increases.
 */
const MIGRATIONS: Record<number, Migration> = {};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function migrate(input: Record<string, unknown>): Record<string, unknown> | 'newer' {
  let doc = input;
  let version = typeof doc.schemaVersion === 'number' ? doc.schemaVersion : CURRENT_SCHEMA_VERSION;
  if (version > CURRENT_SCHEMA_VERSION) return 'newer';
  while (version < CURRENT_SCHEMA_VERSION) {
    const step = MIGRATIONS[version];
    if (!step) break;
    doc = step(doc);
    version += 1;
  }
  return doc;
}

/** Validates (and upgrades) untrusted content from storage, an import or an inline page block. */
export function parseContent(input: unknown): ParseResult {
  if (!isRecord(input))
    return { ok: false, errors: ['The file does not contain portfolio content.'] };
  const migrated = migrate(input);
  if (migrated === 'newer') return { ok: false, errors: [NEWER_VERSION_MESSAGE] };
  const result = contentSchema.safeParse(migrated);
  if (result.success) return { ok: true, content: result.data };
  return {
    ok: false,
    errors: result.error.issues.map((issue) => {
      const path = issue.path.map(String).join('.');
      return path ? `${path}: ${issue.message}` : issue.message;
    }),
  };
}
