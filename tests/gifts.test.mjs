// GiftLedger deadline engine tests. Run: npm run test:gifts
// Node strips the types from lib/gifts.ts; the engine has no runtime imports.
import assert from 'node:assert/strict';
import {
  addDaysISO, assessGift, daysLeft, daysLeftLabel, deadlineISO, parseISODate,
  summarize, timelineOrder, urgencyFor, validateGift,
} from '../lib/gifts.ts';

let count = 0;
const eq = (a, b, msg) => { assert.equal(a, b, msg); count += 1; };
const ok = (v, msg) => { assert.ok(v, msg); count += 1; };

const gift = (over = {}) => ({
  id: 'g1', item: 'Sweater', store: 'Store', price: 68, date: '2026-12-01',
  windowDays: 30, hasReceipt: true, person: 'Priya', direction: 'received',
  decision: 'undecided', savedAt: 0, ...over,
});

// Date parsing and deadline math, including month and year rollover.
eq(parseISODate('2026-02-30'), null, 'invalid day rejected');
eq(parseISODate('24-12-2026'), null, 'wrong format rejected');
eq(addDaysISO('2026-12-25', 30), '2027-01-24', 'year rollover');
eq(deadlineISO(gift()), '2026-12-31', 'deadline = date + window');
eq(daysLeft(gift(), '2026-12-28'), 3, 'days left');
eq(daysLeft(gift(), '2027-01-02'), -2, 'past deadline is negative');

// Urgency bands at every boundary.
eq(urgencyFor(-1), 'expired'); eq(urgencyFor(0), 'urgent');
eq(urgencyFor(3), 'urgent'); eq(urgencyFor(4), 'soon');
eq(urgencyFor(7), 'soon'); eq(urgencyFor(8), 'safe');
eq(daysLeftLabel(0), 'Last day today');
eq(daysLeftLabel(1), '1 day left');
eq(daysLeftLabel(-2), '2 days past');

// Assessment and value at risk rules.
const today = '2026-12-24';
eq(assessGift(gift(), today).atRisk, true, 'undecided open gift at risk');
eq(assessGift(gift({ decision: 'keep' }), today).atRisk, false, 'kept gift not at risk');
eq(assessGift(gift({ date: '2026-11-01' }), today).atRisk, false, 'expired gift not at risk');
eq(assessGift(gift({ decision: 'exchange' }), today).urgency, 'soon', '7 days left is soon');

const ledger = [
  gift({ id: 'a', price: 68, date: '2026-11-27', decision: 'exchange' }),   // 3 left, urgent
  gift({ id: 'b', price: 129, date: '2026-11-30', decision: 'undecided' }), // 6 left, soon
  gift({ id: 'c', price: 45, date: '2026-12-14', decision: 'undecided' }),  // 20 left, safe
  gift({ id: 'd', price: 32, date: '2026-11-14', decision: 'return' }),    // expired
  gift({ id: 'e', price: 38, date: '2026-12-19', windowDays: 60, decision: 'keep' }),
];
const s = summarize(ledger, today);
eq(s.total, 5);
eq(s.valueAtRisk, 68 + 129 + 45, 'value at risk excludes kept and expired');
eq(s.expiredValue, 32);
eq(s.keptValue, 38);
eq(s.urgentCount, 1); eq(s.soonCount, 1); eq(s.expiredCount, 1);
eq(s.undecidedCount, 2);
eq(s.nextDeadline.gift.id, 'a', 'next deadline is soonest open undecided/return/exchange');

// Timeline: soonest first, expired last.
eq(timelineOrder(ledger, today).map((a) => a.gift.id).join(','), 'a,b,c,e,d');

// Validation.
ok(validateGift({ item: '', date: '2026-12-24', windowDays: 30, price: 10 }), 'name required');
ok(validateGift({ item: 'x', date: 'nope', windowDays: 30, price: 10 }), 'date checked');
ok(validateGift({ item: 'x', date: '2026-12-24', windowDays: 999, price: 10 }), 'window capped');
eq(validateGift({ item: 'x', date: '2026-12-24', windowDays: 30, price: 10 }), null, 'valid gift passes');

console.log('gifts.test.mjs: ' + count + ' assertions passed');
