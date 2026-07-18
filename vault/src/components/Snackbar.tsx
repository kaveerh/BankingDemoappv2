import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../design/theme';
import { Txt } from './ui';

interface SnackState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface SnackApi {
  show: (message: string, opts?: { actionLabel?: string; onAction?: () => void }) => void;
}

const SnackbarContext = createContext<SnackApi | null>(null);

export function SnackbarProvider({ children }: { children: React.ReactNode }) {
  const [snack, setSnack] = useState<SnackState | null>(null);
  const insets = useSafeAreaInsets();
  const y = useRef(new Animated.Value(120)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    Animated.timing(y, { toValue: 120, duration: 200, useNativeDriver: true }).start(() => setSnack(null));
  }, [y]);

  const show = useCallback<SnackApi['show']>(
    (message, opts) => {
      if (timer.current) clearTimeout(timer.current);
      setSnack({ message, ...opts });
    },
    [],
  );

  useEffect(() => {
    if (snack) {
      Animated.spring(y, { toValue: 0, useNativeDriver: true, friction: 8 }).start();
      timer.current = setTimeout(hide, 3200);
    }
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [snack, y, hide]);

  return (
    <SnackbarContext.Provider value={{ show }}>
      {children}
      {snack && (
        <Animated.View style={[styles.wrap, { bottom: insets.bottom + 96, transform: [{ translateY: y }] }]} pointerEvents="box-none">
          <Pressable style={styles.snack} onPress={hide}>
            <Txt variant="label" color={colors.textPrimary} style={{ flex: 1 }} numberOfLines={2}>
              {snack.message}
            </Txt>
            {snack.actionLabel && (
              <Pressable
                onPress={() => {
                  snack.onAction?.();
                  hide();
                }}
                hitSlop={8}
              >
                <Txt variant="bodyStrong" color={colors.accent}>
                  {snack.actionLabel}
                </Txt>
              </Pressable>
            )}
          </Pressable>
        </Animated.View>
      )}
    </SnackbarContext.Provider>
  );
}

export function useSnackbar(): SnackApi {
  const ctx = useContext(SnackbarContext);
  if (!ctx) throw new Error('useSnackbar must be used within SnackbarProvider');
  return ctx;
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: spacing.lg, right: spacing.lg },
  snack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
