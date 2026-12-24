import Constants from 'expo-constants';

export type Direction = 'received' | 'given';
export type Decision = 'undecided' | 'keep' | 'return' | 'exchange';
export type Urgency = 'safe' | 'soon' | 'urgent' | 'expired';

export interface Gift {
  id: string;
  item: string;
  store: string;
  price: number;
  /** ISO date (YYYY-MM-DD) the gift was bought or received. */
  date: string;
  /** Return window in days from the date above. */
  windowDays: number;
  hasReceipt: boolean;
  person: string;
  direction: Direction;
  decision: Decision;
  demo?: boolean;
  savedAt: number;
}
export type GiftInput = Omit<Gift, 'id' | 'savedAt' | 'demo'>;

export const URGENCY_LABEL: Record<Urgency, string> = {
  safe: 'Safe', soon: 'Soon', urgent: 'Urgent', expired: 'Expired',
};
export const DECISION_LABEL: Record<Decision, string> = {
  undecided: 'Undecided', keep: 'Keep', return: 'Return', exchange: 'Exchange',
};
export type HistoryKind = 'coach' | 'gift';
export interface HistoryEntry {
  id: string; at: number; title: string; kind: HistoryKind;
  detail: string | null;
}
export type CoachKind = 'thankyou' | 'exchange' | 'return';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export const COACH_KINDS: { id: CoachKind; label: string }[] = [
  { id: 'thankyou', label: 'Thank you note' },
  { id: 'exchange', label: 'Polite exchange message' },
  { id: 'return', label: 'Polite return message' },
];
export const DISCLAIMER = 'GiftLedger tracks the return windows you enter. Store policies vary and change, so always confirm the deadline, receipt rules and condition requirements with the store before you travel. Deadlines shown are computed from your entries, not a store guarantee.';
export const DEMO_NOTE = 'The coach runs on a labelled DEMO on-device engine until the server backend is connected with its server side key. Deadlines, urgency, value at risk and saved gifts work fully on device either way.';
export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function dateLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export function money(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US');
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
