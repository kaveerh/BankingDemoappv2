import { router } from 'expo-router';
import React, { useState } from 'react';
import { Switch, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { useSnackbar } from '../../src/components/Snackbar';
import { Card, Divider, Icon, ListRow, Txt } from '../../src/components/ui';
import { colors, spacing } from '../../src/design/theme';
import { useStore } from '../../src/data/store';

/** S-07 Profile & Security — max depth 2, single support thread. */
export default function ProfileScreen() {
  const { simulateFailure, setSimulateFailure, resetDemo } = useStore();
  const snackbar = useSnackbar();
  const [biometric, setBiometric] = useState(true);

  return (
    <Screen title="Profile">
      <Card style={{ alignItems: 'center', gap: spacing.xs }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' }}>
          <Txt variant="titleLarge" color={colors.onBrand}>
            T
          </Txt>
        </View>
        <Txt variant="titleMedium">Thandi Mokoena</Txt>
        <Txt variant="caption" color={colors.textSecondary}>
          thandi@example.co.za · Verified
        </Txt>
      </Card>

      <Txt variant="caption" color={colors.textMuted} style={{ marginLeft: spacing.xs, marginTop: spacing.sm }}>
        SECURITY
      </Txt>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ListRow
          icon="fingerprint"
          title="Biometric sign-in"
          subtitle="Face ID / fingerprint"
          right={<Switch value={biometric} onValueChange={setBiometric} trackColor={{ true: colors.brand }} thumbColor="#fff" />}
        />
        <Divider />
        <ListRow icon="lock-reset" title="Change PIN" onPress={() => snackbar.show('Change PIN — demo')} />
        <Divider />
        <ListRow icon="cellphone-link" title="Device management" subtitle="2 devices" onPress={() => snackbar.show('Devices — demo')} />
        <Divider />
        <ListRow icon="tune-variant" title="Daily limits" subtitle="R25 000 · requires biometric" onPress={() => snackbar.show('Limits require biometric')} />
      </Card>

      <Txt variant="caption" color={colors.textMuted} style={{ marginLeft: spacing.xs, marginTop: spacing.sm }}>
        SUPPORT
      </Txt>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ListRow icon="message-text-outline" title="Chat with us" subtitle="One thread, full history" onPress={() => snackbar.show('Support thread — demo')} />
        <Divider />
        <ListRow icon="phone-outline" title="Call the bank" onPress={() => snackbar.show('Calling — demo')} />
      </Card>

      <Txt variant="caption" color={colors.textMuted} style={{ marginLeft: spacing.xs, marginTop: spacing.sm }}>
        DEMO CONTROLS
      </Txt>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ListRow
          icon="alert-circle-outline"
          title="Simulate failures"
          subtitle="Force network errors in FakeBankApi"
          tint={colors.warning}
          right={<Switch value={simulateFailure} onValueChange={setSimulateFailure} trackColor={{ true: colors.warning }} thumbColor="#fff" />}
        />
        <Divider />
        <ListRow
          icon="refresh"
          title="Reset demo data"
          tint={colors.accent}
          onPress={() => {
            resetDemo();
            snackbar.show('Demo data reset to fresh state');
          }}
        />
      </Card>

      <ListRow
        icon="logout"
        title="Sign out"
        tint={colors.danger}
        onPress={() => router.replace('/')}
      />
    </Screen>
  );
}
