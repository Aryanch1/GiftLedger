import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { addDaysISO, todayISO } from './gifts';
import { signInWithGoogle } from './google';
import type { Gift, GiftInput, HistoryEntry } from './types';

const HISTORY_KEY = 'giftledger:history:v1';
const GIFTS_KEY = 'giftledger:gifts:v1';
const HISTORY_LIMIT = 40;
const GIFTS_LIMIT = 200;

/** Five seeded DEMO gifts with varied deadlines, clearly labelled. */
export function demoGifts(): Gift[] {
  const today = todayISO();
  const mk = (n: number, daysAgo: number, windowDays: number, rest: Omit<Gift, 'id' | 'date' | 'windowDays' | 'demo' | 'savedAt'>): Gift => ({
    ...rest, id: 'demo-' + n, date: addDaysISO(today, -daysAgo), windowDays, demo: true, savedAt: Date.now(),
  });
  return [
    mk(1, 27, 30, { item: 'Demo: Knit sweater, wrong size', store: 'Demo Store', price: 68, hasReceipt: true, person: 'Aunt Priya', direction: 'received', decision: 'exchange' }),
    mk(2, 24, 30, { item: 'Demo: Wireless earbuds', store: 'Demo Electronics', price: 129, hasReceipt: true, person: 'Cousin Dev', direction: 'received', decision: 'undecided' }),
    mk(3, 10, 30, { item: 'Demo: Board game for Sam', store: 'Demo Toys', price: 45, hasReceipt: true, person: 'Sam', direction: 'given', decision: 'undecided' }),
    mk(4, 40, 30, { item: 'Demo: Candle set', store: 'Demo Home', price: 32, hasReceipt: false, person: 'Neighbour June', direction: 'received', decision: 'return' }),
    mk(5, 5, 60, { item: 'Demo: Cookbook', store: 'Demo Books', price: 38, hasReceipt: true, person: 'Mum', direction: 'received', decision: 'keep' }),
  ];
}

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  history: HistoryEntry[]; gifts: Gift[]; demoActive: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  addGift: (input: GiftInput) => Gift; updateGift: (id: string, patch: Partial<GiftInput>) => void;
  deleteGift: (id: string) => void; clearDemo: () => void; loadDemo: () => void;
  recordHistory: (title: string, kind: HistoryEntry['kind'], detail?: string | null) => void;
  clearHistory: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  // Gifts persist on device (and under users/{uid} once Firebase is
  // configured). Coach selections are per visit and start fresh.
  const [gifts, setGifts] = useState<Gift[]>(() => demoGifts());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [hRaw, gRaw] = await Promise.all([
      AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(GIFTS_KEY),
    ]);
    setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
    const saved = loadJson<Gift[]>(gRaw);
    if (saved) setGifts(saved);
    loadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(GIFTS_KEY, JSON.stringify(gifts)).catch(() => undefined); }, [gifts]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const recordHistory = useCallback((title: string, kind: HistoryEntry['kind'], detail: string | null = null) => {
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, kind, detail }, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const addGift = useCallback((input: GiftInput): Gift => {
    const gift: Gift = { ...input, id: uid('g'), savedAt: Date.now() };
    setGifts((prev) => [gift, ...prev].slice(0, GIFTS_LIMIT));
    return gift;
  }, []);
  const updateGift = useCallback((id: string, patch: Partial<GiftInput>) => {
    setGifts((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }, []);
  const deleteGift = useCallback((id: string) => { setGifts((prev) => prev.filter((g) => g.id !== id)); }, []);
  const clearDemo = useCallback(() => { setGifts((prev) => prev.filter((g) => !g.demo)); }, []);
  const loadDemo = useCallback(() => {
    setGifts((prev) => [...demoGifts(), ...prev.filter((g) => !g.demo)]);
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const demoActive = gifts.some((g) => g.demo);
  const value: AppState = useMemo(() => ({ history, gifts, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addGift, updateGift, deleteGift, clearDemo, loadDemo, recordHistory, clearHistory }), [history, gifts, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addGift, updateGift, deleteGift, clearDemo, loadDemo, recordHistory, clearHistory]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
