/**
 * Temporary stand-in for the real backend commands.
 * Only the types the frontend needs. No database code.
 */

// Result of a CSV lead import (same shape as the full system).
export type ImportResult = {
  inserted: number;
  updated: number;
  skipped: number;
  errors: { row: number; reason: string }[];
  ids: string[];
};