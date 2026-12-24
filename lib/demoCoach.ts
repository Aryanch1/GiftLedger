import { assessGift, daysLeftLabel } from './gifts';
import { money, type CoachKind, type CoachResult, type Gift } from './types';

/**
 * Labelled DEMO coach: warm plain words templates over the on-device
 * deadline assessment, used until the server backend answers with a
 * live key. Drafts are starting points the user edits before sending.
 */
export function demoCoach(kind: CoachKind, gift: Gift, note: string): CoachResult {
  const a = assessGift(gift);
  const person = gift.person.trim() || 'there';
  const item = gift.item.trim() || 'the gift';
  const store = gift.store.trim() || 'the store';
  let message: string;
  if (kind === 'thankyou') {
    message = 'Dear ' + person + ', thank you so much for ' + item + '. It was such a thoughtful choice and it genuinely made my day. '
      + 'I really appreciate you thinking of me, and I hope we can catch up properly soon. With gratitude.';
  } else if (kind === 'exchange') {
    message = 'Hello ' + store + ' team, I received ' + item + ' as a gift and I would love to exchange it for a different size or colour if possible. '
      + (gift.hasReceipt ? 'I have the gift receipt. ' : 'I do not have the receipt, so please let me know what options I have. ')
      + 'My return window runs to ' + a.deadlineLabel + ' (' + daysLeftLabel(a.daysLeft).toLowerCase() + '), so I wanted to ask in good time. '
      + 'Could you please confirm the exchange steps? Thank you very much.';
  } else {
    message = 'Hello ' + store + ' team, I would like to return ' + item + ' (' + money(gift.price) + ') and I am writing before my window closes on '
      + a.deadlineLabel + ' (' + daysLeftLabel(a.daysLeft).toLowerCase() + '). '
      + (gift.hasReceipt ? 'I have the receipt and the item is unused with tags on. ' : 'I do not have the receipt, so please tell me whether store credit is possible. ')
      + 'Could you please confirm where and how to complete the return? Thank you for your help.';
  }
  if (note.trim()) message += ' ' + note.trim();
  return {
    message,
    tips: [
      'Send the thank you first, whatever you decide about keeping the gift.',
      'Keep tags on and packaging intact until the decision is final.',
      'Confirm the deadline and receipt rules with the store before you travel.',
    ],
    source: 'demo',
  };
}
export function demoAnswer(question: string, gift: Gift): string {
  const q = question.toLowerCase();
  const a = assessGift(gift);
  if (q.includes('receipt')) {
    return gift.hasReceipt
      ? 'You marked this gift as having a receipt, which usually makes a refund or exchange straightforward. Keep it with the item.'
      : 'Without a receipt many stores offer store credit or an exchange at the current price. Ask politely and bring photo ID if they request it.';
  }
  if (q.includes('deadline') || q.includes('when') || q.includes('long')) {
    return 'The window for ' + gift.item + ' closes on ' + a.deadlineLabel + ', which is ' + daysLeftLabel(a.daysLeft).toLowerCase() + '. Decide a day early so a busy queue cannot cost you the window.';
  }
  if (q.includes('thank')) {
    return 'Thank the giver for the thought first and name one thing you liked. The thank you note draft on this screen is a good starting point.';
  }
  return 'For ' + gift.item + ', the deadline is ' + a.deadlineLabel + ' (' + daysLeftLabel(a.daysLeft).toLowerCase() + ') and the decision is currently '
    + gift.decision + '. Decide keep, return or exchange while the window is open, and confirm store policy before you go.';
}
