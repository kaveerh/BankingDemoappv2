export type AccountType = 'cheque' | 'savings' | 'credit';

export interface Account {
  id: string;
  nickname: string;
  number: string; // may contain leading zeros; clean on copy
  type: AccountType;
  availableCents: number;
  pendingCents: number;
  holdsCents: number;
  primary: boolean;
}

export interface Beneficiary {
  id: string;
  name: string;
  bank: string;
  accountNumber: string;
  lastTheirRef?: string;
  lastPaidAt?: number; // epoch ms
}

export type TxnKind = 'payment' | 'transfer' | 'card' | 'debit-order' | 'airtime' | 'deposit';
export type TxnDirection = 'in' | 'out';

export interface Transaction {
  id: string;
  accountId: string;
  kind: TxnKind;
  direction: TxnDirection;
  counterparty: string;
  amountCents: number;
  date: number; // epoch ms
  theirRef?: string;
  myRef?: string;
  beneficiaryId?: string;
  category?: string;
}

export interface Card {
  id: string;
  label: string;
  last4: string;
  expiry: string; // MM/YY
  network: 'Visa' | 'Mastercard';
  frozen: boolean;
  virtual: boolean;
  limitCents: number;
  channels: {
    online: boolean;
    international: boolean;
    atm: boolean;
    tap: boolean;
  };
  colorFrom: string;
  colorTo: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  date: number;
  read: boolean;
  kind: 'txn' | 'security' | 'statement' | 'link';
  txnId?: string;
}

export interface PaymentLink {
  id: string;
  amountCents: number;
  reference: string;
  status: 'pending' | 'paid';
  createdAt: number;
  url: string;
}
