import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BouncingDots, Chip, Field, GlassCard, PrimaryButton, Rise, Screen, SectionTitle } from '@/components/ui';
import { coachAnswer, coachMessage } from '@/lib/ai';
import { assessGift, daysLeftLabel } from '@/lib/gifts';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { COACH_KINDS, DEMO_NOTE, DISCLAIMER, type CoachKind, type CoachResult } from '@/lib/types';

export default function CoachScreen() {
  const params = useLocalSearchParams<{ giftId?: string }>();
  const { gifts, recordHistory } = useApp();
  const [giftId, setGiftId] = useState<string | null>(params.giftId ?? null);
  const [kind, setKind] = useState<CoachKind>('thankyou');
  const [note, setNote] = useState('');
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CoachResult | null>(null);
  const [answer, setAnswer] = useState<{ text: string; source: 'live' | 'demo' } | null>(null);
  const gift = useMemo(
    () => gifts.find((g) => g.id === giftId) ?? gifts[0] ?? null,
    [gifts, giftId],
  );
  const run = async () => {
    if (!gift) return;
    setBusy(true);
    try {
      const res = await coachMessage(kind, gift, note);
      setResult(res);
      recordHistory('Coach draft (' + kind + ') for ' + gift.item, 'coach', res.message);
    } finally { setBusy(false); }
  };
  const ask = async () => {
    if (!gift || !question.trim()) return;
    setBusy(true);
    try { setAnswer(await coachAnswer(question.trim(), gift)); } finally { setBusy(false); }
  };
  return (
    <Screen eyebrow="GIFTLEDGER · COACH" title="Kind words, ready to send"
      sub={DEMO_NOTE}>
      <Rise index={0}>
        <GlassCard>
          <SectionTitle>Which gift?</SectionTitle>
          {gifts.length === 0 ? <Text style={styles.body}>Add a gift first, then come back for a draft.</Text> : (
            <View style={styles.chipRow}>
              {gifts.map((g) => (
                <Chip key={g.id} label={g.item.replace(/^Demo: /, '')} selected={gift?.id === g.id} onPress={() => setGiftId(g.id)} />
              ))}
            </View>
          )}
          {gift ? <Text style={styles.body}>Return by {assessGift(gift).deadlineLabel}, {daysLeftLabel(assessGift(gift).daysLeft).toLowerCase()}.</Text> : null}
          <SectionTitle>What do you need?</SectionTitle>
          <View style={styles.chipRow}>
            {COACH_KINDS.map((k) => (
              <Chip key={k.id} label={k.label} selected={kind === k.id} onPress={() => setKind(k.id)} />
            ))}
          </View>
          <Field label="Anything to add? (optional)" placeholder="It was a size too small" value={note} onChangeText={setNote} />
          {busy ? <BouncingDots /> : <PrimaryButton label="Write it for me" onPress={() => void run()} disabled={!gift} />}
          {result ? (
            <>
              <Badge label={result.source === 'live' ? 'LIVE' : 'DEMO'} tone={result.source} />
              <Text style={styles.body}>{result.message}</Text>
              {result.tips.map((tip) => <Text key={tip} style={styles.tip}>• {tip}</Text>)}
            </>
          ) : null}
        </GlassCard>
      </Rise>
      <Rise index={1}>
        <GlassCard>
          <SectionTitle>Ask a returns question</SectionTitle>
          <Field label="Your question" placeholder="What if I have no receipt?" value={question} onChangeText={setQuestion} />
          {busy ? <BouncingDots /> : <PrimaryButton label="Ask" onPress={() => void ask()} disabled={!gift} />}
          {answer ? (
            <>
              <Badge label={answer.source === 'live' ? 'LIVE' : 'DEMO'} tone={answer.source} />
              <Text style={styles.body}>{answer.text}</Text>
            </>
          ) : null}
          <Text style={styles.small}>{DISCLAIMER}</Text>
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  tip: { ...type.body, color: palette.inkSoft },
  small: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
