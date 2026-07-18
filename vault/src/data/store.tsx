import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  seedAccounts,
  seedBeneficiaries,
  seedCards,
  seedNotifications,
  seedTransactions,
  bankPrefixes,
  networkPrefixes,
} from './seed';
import { Account, Beneficiary, Card, Notification, PaymentLink, Transaction } from './types';

/** Simulated network latency, 300–600ms as per spec's FakeBankApi. */
function latency(): Promise<void> {
  return new Promise((r) => setTimeout(r, 300 + Math.floor(Math.random() * 300)));
}

export interface PaymentResult {
  ok: boolean;
  error?: 'insufficient-funds' | 'network' | 'card-frozen';
  txnId?: string;
}

interface StoreValue {
  accounts: Account[];
  beneficiaries: Beneficiary[];
  transactions: Transaction[];
  cards: Card[];
  notifications: Notification[];
  paymentLinks: PaymentLink[];
  unreadCount: number;
  balanceHidden: boolean;
  simulateFailure: boolean;

  toggleBalanceHidden: () => void;
  setSimulateFailure: (v: boolean) => void;

  detectBank: (accountNumber: string) => string | undefined;
  detectNetwork: (mobile: string) => string | undefined;

  makePayment: (input: {
    fromAccountId: string;
    beneficiary: { id?: string; name: string; bank: string; accountNumber: string };
    amountCents: number;
    theirRef: string;
    myRef: string;
    kind?: 'payment' | 'airtime';
    saveBeneficiary?: boolean;
  }) => Promise<PaymentResult>;

  transfer: (input: { fromAccountId: string; toAccountId: string; amountCents: number }) => Promise<PaymentResult>;

  // Cards
  toggleFreeze: (cardId: string) => void;
  toggleChannel: (cardId: string, channel: keyof Card['channels']) => void;
  setCardLimit: (cardId: string, limitCents: number) => void;
  createVirtualCard: (label: string, limitCents: number) => Card;
  killCard: (cardId: string) => void;

  // Edge
  createPaymentLink: (amountCents: number, reference: string) => PaymentLink;

  markAllRead: () => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

let virtualSeq = 1;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>(seedAccounts);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(seedBeneficiaries);
  const [transactions, setTransactions] = useState<Transaction[]>(seedTransactions);
  const [cards, setCards] = useState<Card[]>(seedCards);
  const [notifications, setNotifications] = useState<Notification[]>(seedNotifications);
  const [paymentLinks, setPaymentLinks] = useState<PaymentLink[]>([]);
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const pushNotification = useCallback((n: Omit<Notification, 'id' | 'date' | 'read'>) => {
    setNotifications((prev) => [
      { ...n, id: `ntf-${Date.now()}`, date: Date.now(), read: false },
      ...prev,
    ]);
  }, []);

  const detectBank = useCallback((accountNumber: string) => {
    const digits = accountNumber.replace(/\D/g, '');
    return bankPrefixes.find((b) => digits.startsWith(b.prefix))?.bank;
  }, []);

  const detectNetwork = useCallback((mobile: string) => {
    const digits = mobile.replace(/\D/g, '');
    return networkPrefixes.find((n) => digits.startsWith(n.prefix))?.network;
  }, []);

  const makePayment = useCallback<StoreValue['makePayment']>(
    async (input) => {
      await latency();
      if (simulateFailure) {
        return { ok: false, error: 'network' };
      }
      const from = accounts.find((a) => a.id === input.fromAccountId);
      if (!from || from.availableCents < input.amountCents) {
        return { ok: false, error: 'insufficient-funds' };
      }
      const txnId = `txn-${Date.now()}`;
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === input.fromAccountId ? { ...a, availableCents: a.availableCents - input.amountCents } : a,
        ),
      );
      const txn: Transaction = {
        id: txnId,
        accountId: input.fromAccountId,
        kind: input.kind === 'airtime' ? 'airtime' : 'payment',
        direction: 'out',
        counterparty: input.beneficiary.name,
        amountCents: input.amountCents,
        date: Date.now(),
        theirRef: input.theirRef,
        myRef: input.myRef,
        beneficiaryId: input.beneficiary.id,
        category: input.kind === 'airtime' ? 'Airtime' : 'Payments',
      };
      setTransactions((prev) => [txn, ...prev]);
      if (input.saveBeneficiary && !input.beneficiary.id) {
        setBeneficiaries((prev) => [
          ...prev,
          {
            id: `ben-${Date.now()}`,
            name: input.beneficiary.name,
            bank: input.beneficiary.bank,
            accountNumber: input.beneficiary.accountNumber,
            lastTheirRef: input.theirRef,
            lastPaidAt: Date.now(),
          },
        ]);
      } else if (input.beneficiary.id) {
        setBeneficiaries((prev) =>
          prev.map((b) =>
            b.id === input.beneficiary.id ? { ...b, lastPaidAt: Date.now(), lastTheirRef: input.theirRef } : b,
          ),
        );
      }
      pushNotification({
        title: input.kind === 'airtime' ? 'Airtime purchased' : 'Payment sent',
        body: `R${(input.amountCents / 100).toFixed(2)} to ${input.beneficiary.name} — ${input.theirRef}`,
        kind: 'txn',
        txnId,
      });
      return { ok: true, txnId };
    },
    [accounts, simulateFailure, pushNotification],
  );

  const transfer = useCallback<StoreValue['transfer']>(
    async (input) => {
      await latency();
      if (simulateFailure) return { ok: false, error: 'network' };
      const from = accounts.find((a) => a.id === input.fromAccountId);
      if (!from || from.availableCents < input.amountCents) {
        return { ok: false, error: 'insufficient-funds' };
      }
      const txnId = `txn-${Date.now()}`;
      setAccounts((prev) =>
        prev.map((a) => {
          if (a.id === input.fromAccountId) return { ...a, availableCents: a.availableCents - input.amountCents };
          if (a.id === input.toAccountId) return { ...a, availableCents: a.availableCents + input.amountCents };
          return a;
        }),
      );
      const toAcc = accounts.find((a) => a.id === input.toAccountId);
      setTransactions((prev) => [
        {
          id: txnId,
          accountId: input.fromAccountId,
          kind: 'transfer',
          direction: 'out',
          counterparty: `Transfer to ${toAcc?.nickname ?? 'account'}`,
          amountCents: input.amountCents,
          date: Date.now(),
          category: 'Transfers',
        },
        ...prev,
      ]);
      pushNotification({
        title: 'Transfer complete',
        body: `R${(input.amountCents / 100).toFixed(2)} moved to ${toAcc?.nickname}`,
        kind: 'txn',
        txnId,
      });
      return { ok: true, txnId };
    },
    [accounts, simulateFailure, pushNotification],
  );

  const toggleFreeze = useCallback((cardId: string) => {
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, frozen: !c.frozen } : c)));
  }, []);

  const toggleChannel = useCallback((cardId: string, channel: keyof Card['channels']) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, channels: { ...c.channels, [channel]: !c.channels[channel] } } : c)),
    );
  }, []);

  const setCardLimit = useCallback((cardId: string, limitCents: number) => {
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, limitCents } : c)));
  }, []);

  const createVirtualCard = useCallback<StoreValue['createVirtualCard']>((label, limitCents) => {
    const card: Card = {
      id: `card-virtual-${Date.now()}`,
      label: label || `Virtual ${virtualSeq++}`,
      last4: String(Math.floor(1000 + Math.random() * 9000)),
      expiry: '12/30',
      network: 'Visa',
      frozen: false,
      virtual: true,
      limitCents,
      channels: { online: true, international: false, atm: false, tap: true },
      colorFrom: '#243B8A',
      colorTo: '#4A6BD6',
    };
    setCards((prev) => [...prev, card]);
    return card;
  }, []);

  const killCard = useCallback((cardId: string) => {
    setCards((prev) => prev.filter((c) => c.id !== cardId));
  }, []);

  const createPaymentLink = useCallback<StoreValue['createPaymentLink']>((amountCents, reference) => {
    const link: PaymentLink = {
      id: `lnk-${Date.now()}`,
      amountCents,
      reference,
      status: 'pending',
      createdAt: Date.now(),
      url: `https://vault.pay/r/${Math.random().toString(36).slice(2, 8)}`,
    };
    setPaymentLinks((prev) => [link, ...prev]);
    // Simulate payment landing after a delay
    setTimeout(() => {
      setPaymentLinks((prev) => prev.map((l) => (l.id === link.id ? { ...l, status: 'paid' } : l)));
      pushNotification({ title: 'Payment link paid', body: `${reference} — R${(amountCents / 100).toFixed(2)} received`, kind: 'link' });
    }, 12000);
    return link;
  }, [pushNotification]);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const resetDemo = useCallback(() => {
    setAccounts(seedAccounts);
    setBeneficiaries(seedBeneficiaries);
    setTransactions(seedTransactions);
    setCards(seedCards);
    setNotifications(seedNotifications);
    setPaymentLinks([]);
    setBalanceHidden(false);
    setSimulateFailure(false);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const value = useMemo<StoreValue>(
    () => ({
      accounts,
      beneficiaries,
      transactions,
      cards,
      notifications,
      paymentLinks,
      unreadCount,
      balanceHidden,
      simulateFailure,
      toggleBalanceHidden: () => setBalanceHidden((v) => !v),
      setSimulateFailure,
      detectBank,
      detectNetwork,
      makePayment,
      transfer,
      toggleFreeze,
      toggleChannel,
      setCardLimit,
      createVirtualCard,
      killCard,
      createPaymentLink,
      markAllRead,
      resetDemo,
    }),
    [
      accounts, beneficiaries, transactions, cards, notifications, paymentLinks, unreadCount,
      balanceHidden, simulateFailure, detectBank, detectNetwork, makePayment, transfer,
      toggleFreeze, toggleChannel, setCardLimit, createVirtualCard, killCard, createPaymentLink, markAllRead, resetDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

export function useAccount(id?: string): Account | undefined {
  const { accounts } = useStore();
  return accounts.find((a) => a.id === id) ?? accounts.find((a) => a.primary);
}
