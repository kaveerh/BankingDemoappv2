import React, { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { useSnackbar } from '../../src/components/Snackbar';
import { Card, Chip, Divider, ListRow } from '../../src/components/ui';
import { colors, formatRand } from '../../src/design/theme';

const ORDERS = [
  { id: 'do-1', name: 'Discovery Life', amountCents: 78500, day: '1st', active: true },
  { id: 'do-2', name: 'Vodacom Contract', amountCents: 59900, day: '2nd', active: true },
  { id: 'do-3', name: 'Old Mutual', amountCents: 120000, day: '25th', active: true },
  { id: 'do-4', name: 'Gym (cancelled)', amountCents: 49900, day: '15th', active: false },
];

/** FR-08 Debit order management — view + dispute. */
export default function DebitOrders() {
  const snackbar = useSnackbar();
  const [disputed, setDisputed] = useState<string[]>([]);

  return (
    <Screen title="Debit orders" showBack>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {ORDERS.map((o, i) => (
          <View key={o.id}>
            {i > 0 && <Divider />}
            <ListRow
              icon="repeat"
              title={o.name}
              subtitle={`${formatRand(o.amountCents)} · ${o.day} of month`}
              tint={o.active ? colors.brandBright : colors.textMuted}
              right={
                disputed.includes(o.id) ? (
                  <Chip label="Disputed" tint={colors.warning} />
                ) : o.active ? (
                  <Chip label="Active" tint={colors.success} />
                ) : (
                  <Chip label="Inactive" tint={colors.textMuted} />
                )
              }
              onPress={
                o.active && !disputed.includes(o.id)
                  ? () => {
                      setDisputed((d) => [...d, o.id]);
                      snackbar.show(`Dispute lodged for ${o.name}`);
                    }
                  : undefined
              }
            />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
