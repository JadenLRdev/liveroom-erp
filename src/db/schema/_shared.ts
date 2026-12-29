import { numeric, timestamp } from "drizzle-orm/pg-core";

/** Money columns use NUMERIC to avoid floating-point rounding errors (report section 6.5). */
export const money = (name: string) => numeric(name, { precision: 14, scale: 2, mode: "number" });

export const createdAt = () => timestamp("created_at", { withTimezone: true, mode: "date" }).defaultNow().notNull();
export const updatedAt = () => timestamp("updated_at", { withTimezone: true, mode: "date" }).defaultNow().notNull();
export const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
