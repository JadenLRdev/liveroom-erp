/** Proposal quote maths, shared by the builder UI, the API and the PDF. Pure - safe to import anywhere. */
export const round2 = (n: number) => Math.round(n * 100) / 100;

export function proposalTotals(lines: { qty: number; rate: number }[], discountPct: number, vatPct: number) {
  const subtotal = round2(lines.reduce((s, l) => s + l.qty * l.rate, 0));
  const discount = round2((subtotal * discountPct) / 100);
  const vat = round2(((subtotal - discount) * vatPct) / 100);
  return { subtotal, discount, vat, total: round2(subtotal - discount + vat) };
}

/** Report Algorithm 2 - weighted pipeline value of open deals (not Won or Lost). */
export function weightedPipeline<T extends { stage: string; value: number; probability: number }>(deals: T[]) {
  const byStage: Record<string, number> = {};
  let total = 0;
  for (const d of deals) {
    if (d.stage === "Won" || d.stage === "Lost") continue;
    const w = (d.value * d.probability) / 100;
    total += w;
    byStage[d.stage] = (byStage[d.stage] ?? 0) + w;
  }
  for (const k of Object.keys(byStage)) byStage[k] = round2(byStage[k]!);
  return { total: round2(total), byStage };
}
