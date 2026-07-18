import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { Card, Divider, ListRow } from '../../src/components/ui';
import { colors } from '../../src/design/theme';

/** S-03 Pay Hub — a router, kept as a scannable vertical list (not a grid). */
export default function PayHub() {
  return (
    <Screen title="Pay">
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ListRow
          icon="account-arrow-right"
          title="Pay beneficiary"
          subtitle="Send to someone you've paid before"
          tint={colors.brandBright}
          onPress={() => router.push('/pay/beneficiary')}
        />
        <Divider />
        <ListRow
          icon="account-plus"
          title="Pay someone new"
          subtitle="Add details, bank auto-detected"
          tint={colors.brandBright}
          onPress={() => router.push('/pay/new')}
        />
        <Divider />
        <ListRow
          icon="qrcode-scan"
          title="Scan QR"
          subtitle="Pay a merchant by QR code"
          tint={colors.accent}
          onPress={() => router.push('/edge/qr')}
        />
        <Divider />
        <ListRow
          icon="link-variant"
          title="Send payment link"
          subtitle="Request money with a shareable link"
          tint={colors.accent}
          onPress={() => router.push('/edge/link')}
        />
        <Divider />
        <ListRow
          icon="cash-fast"
          title="Cardless cash"
          subtitle="Withdraw at an ATM without a card"
          tint={colors.accent}
          onPress={() => router.push('/edge/cash')}
        />
      </Card>

      <View style={{ height: 8 }} />

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ListRow icon="swap-horizontal" title="Transfer between accounts" subtitle="Move money instantly" onPress={() => router.push('/pay/transfer')} />
        <Divider />
        <ListRow icon="cellphone" title="Buy airtime & data" subtitle="Network auto-detected" onPress={() => router.push('/pay/airtime')} />
        <Divider />
        <ListRow icon="repeat" title="Debit orders" subtitle="View and dispute" onPress={() => router.push('/pay/debit-orders')} />
      </Card>
    </Screen>
  );
}
