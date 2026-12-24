import type { Decision, Gift, Urgency } from './types';

/**
 * GiftLedger deadline engine. Pure functions, no runtime imports, so
 * Node can type-strip and test this file directly. The Python backend
 * mirrors the same rules in api/_giftlogic.py.
 * Rules: deadline = gift date + windowDays. Days left counts whole
 * calendar days from today. Urgency: expired when days left < 0,
 * urgent at 0 to 3, soon at 4 to 7, safe above 7. Value at risk is
 * the money still recoverable but not yet decided safe: gifts marked
 * undecided, return or exchange whose window is still open.
 */
export const DAY_MS = 24 * 60 * 60 * 1000;

export function parseISODate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso || '').trim());
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) return null;
  return d;
}
export function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
export function todayISO(now: Date = new Date()): string {
  return toISODate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}
export function addDaysISO(iso: string, days: number): string {
  const d = parseISODate(iso);
  if (!d) return iso;
  return toISODate(new Date(d.getTime() + Math.round(days) * DAY_MS));
}
export function deadlineISO(gift: Pick<Gift, 'date' | 'windowDays'>): string {
  return addDaysISO(gift.date, Math.max(0, Math.round(gift.windowDays || 0)));
}
export function daysLeft(gift: Pick<Gift, 'date' | 'windowDays'>, today: string = todayISO()): number {
  const dl = parseISODate(deadlineISO(gift));
  const td = parseISODate(today);
  if (!dl || !td) return 0;
  return Math.round((dl.getTime() - td.getTime()) / DAY_MS);
}
export function urgencyFor(days: number): Urgency {
  if (days < 0) return 'expired';
  if (days <= 3) return 'urgent';
  if (days <= 7) return 'soon';
  return 'safe';
}
export interface GiftAssessment {
  gift: Gift; deadline: string; daysLeft: number; urgency: Urgency;
  atRisk: boolean; deadlineLabel: string;
}
export function assessGift(gift: Gift, today: string = todayISO()): GiftAssessment {
  const left = daysLeft(gift, today);
  const deadline = deadlineISO(gift);
  const d = parseISODate(deadline);
  return {
    gift, deadline, daysLeft: left, urgency: urgencyFor(left),
    atRisk: gift.decision !== 'keep' && left >= 0,
    deadlineLabel: d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : deadline,
  };
}
export interface LedgerSummary {
  total: number; valueAtRisk: number; expiredValue: number; keptValue: number;
  urgentCount: number; soonCount: number; expiredCount: number; undecidedCount: number;
  nextDeadline: GiftAssessment | null;
}
export function summarize(gifts: Gift[], today: string = todayISO()): LedgerSummary {
  const assessed = gifts.map((g) => assessGift(g, today));
  const open = assessed.filter((a) => a.daysLeft >= 0 && a.gift.decision !== 'keep')
    .sort((a, b) => a.daysLeft - b.daysLeft);
  return {
    total: gifts.length,
    valueAtRisk: assessed.filter((a) => a.atRisk).reduce((s, a) => s + (a.gift.price || 0), 0),
    expiredValue: assessed.filter((a) => a.urgency === 'expired' && a.gift.decision !== 'keep')
      .reduce((s, a) => s + (a.gift.price || 0), 0),
    keptValue: assessed.filter((a) => a.gift.decision === 'keep').reduce((s, a) => s + (a.gift.price || 0), 0),
    urgentCount: assessed.filter((a) => a.urgency === 'urgent').length,
    soonCount: assessed.filter((a) => a.urgency === 'soon').length,
    expiredCount: assessed.filter((a) => a.urgency === 'expired').length,
    undecidedCount: gifts.filter((g) => g.decision === 'undecided').length,
    nextDeadline: open[0] ?? null,
  };
}
/** Timeline order: soonest deadline first, expired last by most recent. */
export function timelineOrder(gifts: Gift[], today: string = todayISO()): GiftAssessment[] {
  return gifts.map((g) => assessGift(g, today)).sort((a, b) => {
    const ae = a.daysLeft < 0 ? 1 : 0; const be = b.daysLeft < 0 ? 1 : 0;
    if (ae !== be) return ae - be;
    return ae ? b.daysLeft - a.daysLeft : a.daysLeft - b.daysLeft;
  });
}
export function daysLeftLabel(days: number): string {
  if (days < 0) return Math.abs(days) + (Math.abs(days) === 1 ? ' day past' : ' days past');
  if (days === 0) return 'Last day today';
  if (days === 1) return '1 day left';
  return days + ' days left';
}
export function validateGift(input: { item: string; date: string; windowDays: number; price: number }): string | null {
  if (!input.item.trim()) return 'Give the gift a name first.';
  if (!parseISODate(input.date)) return 'Date must look like 2026-12-24.';
  if (!Number.isFinite(input.windowDays) || input.windowDays < 0 || input.windowDays > 730) return 'Return window must be 0 to 730 days.';
  if (!Number.isFinite(input.price) || input.price < 0) return 'Price cannot be negative.';
  return null;
}
export const DECISIONS: Decision[] = ['undecided', 'keep', 'return', 'exchange'];
