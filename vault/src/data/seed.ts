import { Account, Beneficiary, Card, Notification, Transaction } from './types';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

export const seedAccounts: Account[] = [
  {
    id: 'acc-cheque',
    nickname: 'Everyday',
    number: '0012845770',
    type: 'cheque',
    availableCents: 4823145,
    pendingCents: 21000,
    holdsCents: 15000,
    primary: true,
  },
  {
    id: 'acc-savings',
    nickname: 'Savings Pocket',
    number: '0098120445',
    type: 'savings',
    availableCents: 12650000,
    pendingCents: 0,
    holdsCents: 0,
    primary: false,
  },
  {
    id: 'acc-credit',
    nickname: 'Gold Credit',
    number: '4571002298',
    type: 'credit',
    availableCents: 3200000,
    pendingCents: 48000,
    holdsCents: 0,
    primary: false,
  },
];

export const seedBeneficiaries: Beneficiary[] = [
  { id: 'ben-mom', name: 'Mom', bank: 'Capitec', accountNumber: '1472039981', lastTheirRef: 'Groceries', lastPaidAt: now - 3 * DAY },
  { id: 'ben-landlord', name: 'Landlord', bank: 'FNB', accountNumber: '6201194420', lastTheirRef: 'Rent July', lastPaidAt: now - 12 * DAY },
  { id: 'ben-sipho', name: 'Sipho Ndlovu', bank: 'Nedbank', accountNumber: '1975200043', lastTheirRef: 'Split dinner', lastPaidAt: now - 1 * DAY },
  { id: 'ben-gym', name: 'City Gym', bank: 'Standard Bank', accountNumber: '0510338827', lastTheirRef: 'Membership', lastPaidAt: now - 27 * DAY },
  { id: 'ben-lerato', name: 'Lerato M', bank: 'Absa', accountNumber: '4088120933', lastTheirRef: 'Stokvel', lastPaidAt: now - 9 * DAY },
  { id: 'ben-plumber', name: 'Ace Plumbing', bank: 'TymeBank', accountNumber: '5300091124', lastTheirRef: 'Invoice 88', lastPaidAt: now - 40 * DAY },
];

// Bank auto-detect prefixes for "Pay someone new"
export const bankPrefixes: { prefix: string; bank: string }[] = [
  { prefix: '14', bank: 'Capitec' },
  { prefix: '62', bank: 'FNB' },
  { prefix: '19', bank: 'Nedbank' },
  { prefix: '05', bank: 'Standard Bank' },
  { prefix: '40', bank: 'Absa' },
  { prefix: '53', bank: 'TymeBank' },
];

// Mobile network prefixes for airtime auto-detect
export const networkPrefixes: { prefix: string; network: string }[] = [
  { prefix: '082', network: 'Vodacom' },
  { prefix: '083', network: 'MTN' },
  { prefix: '084', network: 'Cell C' },
  { prefix: '081', network: 'Telkom' },
  { prefix: '076', network: 'Vodacom' },
  { prefix: '073', network: 'MTN' },
];

const merchants = [
  ['Woolworths', 'Groceries', 68430],
  ['Uber', 'Transport', 9200],
  ['Netflix', 'Entertainment', 19900],
  ['Shell Garage', 'Fuel', 85000],
  ['Checkers', 'Groceries', 42310],
  ['Pick n Pay', 'Groceries', 31200],
  ['Vida e Caffè', 'Eating out', 5450],
  ['Takealot', 'Shopping', 129900],
  ['Dis-Chem', 'Health', 24800],
  ['Nandos', 'Eating out', 13900],
] as const;

function buildTransactions(): Transaction[] {
  const txns: Transaction[] = [];
  let idc = 0;
  // Salary deposits monthly
  for (let m = 0; m < 3; m++) {
    txns.push({
      id: `txn-${idc++}`,
      accountId: 'acc-cheque',
      kind: 'deposit',
      direction: 'in',
      counterparty: 'Salary — Meridian Ltd',
      amountCents: 3850000,
      date: now - (m * 30 + 2) * DAY,
      category: 'Income',
    });
  }
  // Card spend spread over 90 days
  for (let d = 0; d < 90; d++) {
    if (d % 2 === 0) {
      const [name, cat, amt] = merchants[d % merchants.length];
      txns.push({
        id: `txn-${idc++}`,
        accountId: 'acc-cheque',
        kind: 'card',
        direction: 'out',
        counterparty: name,
        amountCents: amt as number,
        date: now - d * DAY - 3600_000,
        category: cat as string,
      });
    }
  }
  // Some payments to beneficiaries
  const payHist: [string, number, string, number][] = [
    ['Mom', 50000, 'Groceries', 3],
    ['Sipho Ndlovu', 24000, 'Split dinner', 1],
    ['Landlord', 950000, 'Rent July', 12],
    ['Lerato M', 30000, 'Stokvel', 9],
    ['City Gym', 59900, 'Membership', 27],
  ];
  for (const [who, amt, ref, ago] of payHist) {
    txns.push({
      id: `txn-${idc++}`,
      accountId: 'acc-cheque',
      kind: 'payment',
      direction: 'out',
      counterparty: who,
      amountCents: amt,
      date: now - ago * DAY,
      theirRef: ref,
      myRef: who,
      category: 'Payments',
    });
  }
  // Debit orders
  txns.push({
    id: `txn-${idc++}`,
    accountId: 'acc-cheque',
    kind: 'debit-order',
    direction: 'out',
    counterparty: 'Discovery Life',
    amountCents: 78500,
    date: now - 5 * DAY,
    category: 'Insurance',
  });
  return txns.sort((a, b) => b.date - a.date);
}

export const seedTransactions: Transaction[] = buildTransactions();

export const seedCards: Card[] = [
  {
    id: 'card-primary',
    label: 'Everyday Debit',
    last4: '4291',
    expiry: '08/29',
    network: 'Visa',
    frozen: false,
    virtual: false,
    limitCents: 5000000,
    channels: { online: true, international: false, atm: true, tap: true },
    colorFrom: '#0B6E66',
    colorTo: '#12A093',
  },
  {
    id: 'card-credit',
    label: 'Gold Credit',
    last4: '7745',
    expiry: '02/28',
    network: 'Mastercard',
    frozen: false,
    virtual: false,
    limitCents: 3200000,
    channels: { online: true, international: true, atm: true, tap: true },
    colorFrom: '#3A2E12',
    colorTo: '#8A6D1E',
  },
];

export const seedNotifications: Notification[] = [
  { id: 'ntf-1', title: 'Payment sent', body: 'R240.00 to Sipho Ndlovu — Split dinner', date: now - 1 * DAY, read: false, kind: 'txn' },
  { id: 'ntf-2', title: 'Card purchase', body: 'R92.00 at Uber on Everyday Debit', date: now - 1 * DAY - 7200_000, read: false, kind: 'txn' },
  { id: 'ntf-3', title: 'Statement ready', body: 'June statement for Everyday is available', date: now - 6 * DAY, read: true, kind: 'statement' },
  { id: 'ntf-4', title: 'New device signed in', body: 'iPhone 15 · Cape Town · just now', date: now - 8 * DAY, read: true, kind: 'security' },
];
