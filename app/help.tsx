import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GlassCard, Rise, Screen, SectionTitle } from '@/components/ui';
import { palette, type } from '@/lib/theme';
import { DEMO_NOTE, DISCLAIMER } from '@/lib/types';

const FAQS: [string, string][] = [
  ['How is the deadline worked out?', 'GiftLedger adds the return window in days to the date you enter. A gift received on December 25 with a 30 day window shows a deadline of January 24. Urgency is safe above 7 days left, soon at 4 to 7, urgent at 0 to 3, and expired once the date has passed.'],
  ['What is value at risk?', 'It is the money you could still recover: gifts marked undecided, return or exchange whose window is still open. Marking a gift Keep takes it out of the at risk total, because the decision is made.'],
  ['What if I have no receipt?', 'Many stores offer store credit or an exchange at the current selling price, sometimes with photo ID. Mark the gift as no receipt and the coach drafts will ask about your options politely.'],
  ['Should I tell the giver?', 'Send the thank you note first, whatever you decide. If you exchange, most givers would rather you have something you will use. The coach drafts keep the tone warm and honest.'],
  ['What about gifts I gave?', 'Track those too. If the person needs a different size, you are the one with the receipt and the deadline. Direction is set on the Add screen.'],
  ['Are the demo gifts real?', 'No. Five clearly labelled DEMO gifts show every urgency state on first open. Clear them from the Ledger screen whenever you like.'],
];
export default function HelpScreen() {
  return (
    <Screen eyebrow="GIFTLEDGER · HELP" title="Help and returns basics" sub={DEMO_NOTE}>
      {FAQS.map(([q, a], i) => (
        <Rise key={q} index={i}>
          <GlassCard>
            <SectionTitle>{q}</SectionTitle>
            <Text style={styles.body}>{a}</Text>
          </GlassCard>
        </Rise>
      ))}
      <Rise index={FAQS.length}>
        <GlassCard>
          <SectionTitle>Important</SectionTitle>
          <Text style={styles.body}>{DISCLAIMER}</Text>
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
});
