/**
 * The first page after installing, before login: three steps in the order the
 * office wants them — 1. let the app run in the background (the battery
 * setting that stops alerts on many phones), 2. allow job alerts, 3. allow
 * location. Each button goes straight to the phone's question or the right
 * settings page; a tick shows what is done. He can carry on with steps left:
 * the Home card and going Online ask again.
 */

import Ionicons from '@expo/vector-icons/Ionicons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Linking, Platform, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { openNotificationSettings } from '@/components/JobAlertsCard';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Screen } from '@/components/Screen';
import { markSetupDone } from '@/data/setup';
import { useI18n } from '@/i18n';
import { type AlertPermission, alertPermission, jobAlertsToken } from '@/notifications/push';
import { makeStyles, radius, space, useTheme } from '@/theme';

type LocState = 'granted' | 'ask' | 'blocked';

async function locationState(): Promise<LocState> {
  try {
    const p = await Location.getForegroundPermissionsAsync();
    return p.status === 'granted' ? 'granted' : p.canAskAgain === false ? 'blocked' : 'ask';
  } catch {
    return 'ask';
  }
}

export default function SetupScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const styles = useStyles();
  const android = Platform.OS === 'android';
  // The phone cannot tell an app whether its battery setting was changed: the step counts as done once he has been there.
  const [background, setBackground] = useState(!android);
  const [alerts, setAlerts] = useState<AlertPermission | null>(null);
  const [location, setLocation] = useState<LocState | null>(null);

  useEffect(() => {
    const refresh = () => {
      void alertPermission().then(setAlerts);
      void locationState().then(setLocation);
    };
    refresh();
    // Back from a settings page: show what changed.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => sub.remove();
  }, []);

  const openBackground = () => {
    setBackground(true);
    void Linking.openSettings();
  };
  const allowAlerts = async () => {
    if (alerts === 'blocked') return void openNotificationSettings();
    await jobAlertsToken(t.online.channel, true);
    setAlerts(await alertPermission());
  };
  const allowLocation = async () => {
    if (location === 'blocked') return void Linking.openSettings();
    await Location.requestForegroundPermissionsAsync().catch(() => null);
    setLocation(await locationState());
  };
  const finish = async () => {
    await markSetupDone();
    router.replace('/');
  };

  const steps = [
    ...(android
      ? [
          {
            key: 'background',
            done: background,
            title: t.setup.backgroundTitle,
            body: t.setup.backgroundBody,
            button: t.setup.backgroundButton,
            onPress: openBackground,
          },
        ]
      : []),
    {
      key: 'alerts',
      done: alerts === 'granted',
      title: t.setup.alertsTitle,
      body: t.setup.alertsBody,
      button: alerts === 'blocked' ? t.setup.openSettings : t.setup.alertsButton,
      onPress: () => void allowAlerts(),
    },
    {
      key: 'location',
      done: location === 'granted',
      title: t.setup.locationTitle,
      body: t.setup.locationBody,
      button: location === 'blocked' ? t.setup.openSettings : t.setup.locationButton,
      onPress: () => void allowLocation(),
    },
  ];

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <Button title={t.setup.next} icon="arrow-forward" onPress={() => void finish()} testID="setup-next" />
      }
    >
      <View style={styles.top}>
        <LanguageToggle size="small" />
        <AppText variant="display" weight="heavy">
          {t.setup.title}
        </AppText>
        <AppText color={colors.textMuted}>{t.setup.subtitle}</AppText>
      </View>
      {steps.map((s, i) => (
        <View key={s.key} style={styles.step} testID={`setup-${s.key}`}>
          <View style={styles.head}>
            <Ionicons
              name={s.done ? 'checkmark-circle' : 'ellipse-outline'}
              size={26}
              color={s.done ? colors.success : colors.textFaint}
            />
            <AppText weight="bold" style={{ flex: 1 }}>
              {`${i + 1}. ${s.title}`}
            </AppText>
          </View>
          <AppText variant="small" color={colors.textMuted}>
            {s.done ? t.setup.done : s.body}
          </AppText>
          {s.done ? null : (
            <Button
              title={s.button}
              variant="outline"
              compact
              onPress={s.onPress}
              testID={`setup-${s.key}-go`}
            />
          )}
        </View>
      ))}
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  top: { gap: space.sm, marginBottom: space.md },
  step: {
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.lg,
    backgroundColor: c.surface,
    marginBottom: space.md,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
}));
