/**
 * Home: Online / Offline, job alerts, and only the ride he is on (activeRide),
 * with the customer's pin on a map. New offers, the ones waiting for the
 * office's call and the rides not started yet are in Rides.
 */

import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, View } from 'react-native';

import { type Driver, useDriverAuth } from '@/auth/DriverAuth';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { JobCard } from '@/components/JobCard';
import { LanguageToggle } from '@/components/LanguageToggle';
import { OffersSection } from '@/components/OffersSection';
import { PickupMap } from '@/components/PickupMap';
import { Screen } from '@/components/Screen';
import { type Job, activeRide, watchJobs } from '@/data/jobs';
import { useSetupDone } from '@/data/setup';
import { type TripTaps, watchTripTaps } from '@/data/tripTaps';
import { env } from '@/env';
import { useI18n } from '@/i18n';
import { stopSharing } from '@/tracking/sharing';
import { useSharing } from '@/tracking/useSharing';
import { makeStyles, space, useTheme } from '@/theme';

export default function HomeScreen() {
  const { state } = useDriverAuth();
  const { colors } = useTheme();
  const setup = useSetupDone();
  if (setup === false) return <Redirect href="/setup" />;
  if (state.status === 'loading' || setup === null) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.amber} />
      </View>
    );
  }
  if (state.status === 'out') return <Redirect href="/login" />;
  return <Home driver={state.driver} />;
}

/** His taps on each of these jobs, live: job id → taps (null = none yet). */
function useTaps(jobs: Job[] | null): Record<string, TripTaps | null> {
  const [taps, setTaps] = useState<Record<string, TripTaps | null>>({});
  const ids = (jobs ?? []).map((j) => j.id).join(' ');
  useEffect(() => {
    const offs = ids
      .split(' ')
      .filter(Boolean)
      // A refused read (the job is no longer his) counts as no taps: it leaves the list anyway.
      .map((id) => watchTripTaps(id, (tp) => setTaps((m) => ({ ...m, [id]: tp ?? null }))));
    return () => offs.forEach((off) => off());
  }, [ids]);
  return taps;
}

function Home({ driver }: { driver: Driver }) {
  const { phone, name, driverId } = driver;
  const { t } = useI18n();
  const { colors } = useTheme();
  const styles = useStyles();
  const { logOut } = useDriverAuth();
  const sharing = useSharing();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(0);
  const taps = useTaps(jobs);

  useEffect(() => {
    return watchJobs(phone, driverId, (list) => {
      setFailed(!list);
      if (list) setJobs(list);
    });
  }, [phone, driverId, round]);

  // Sharing on a job that has left the list (completed or reassigned): stop it.
  useEffect(() => {
    if (jobs && sharing && !jobs.some((j) => j.id === sharing.bookingId)) {
      void stopSharing({ markEnded: false });
      Alert.alert(t.appName, t.jobs.stillSharing);
    }
  }, [jobs, sharing, t]);

  const ride = jobs ? activeRide(jobs, taps) : undefined;

  const confirmLogout = () =>
    Alert.alert(t.jobs.logout, t.jobs.logoutConfirm, [
      { text: t.jobs.cancel, style: 'cancel' },
      { text: t.jobs.logout, style: 'destructive', onPress: () => void logOut() },
    ]);

  return (
    <Screen edges={['top']} refreshing={false} onRefresh={() => setRound((r) => r + 1)}>
      <View style={styles.header}>
        <AppText variant="display" weight="heavy" style={{ flex: 1 }}>
          {name ? t.jobs.hello(name.split(' ')[0] ?? name) : t.appName}
        </AppText>
        <LanguageToggle size="small" />
      </View>

      <OffersSection driver={driver} show="controls" />

      <AppText variant="heading" weight="heavy" style={{ marginTop: space.md }}>
        {t.jobs.active}
      </AppText>
      {failed ? (
        <Card tone="cream">
          <AppText>{t.jobs.loadFailed}</AppText>
        </Card>
      ) : ride === undefined ? (
        <ActivityIndicator color={colors.amber} style={{ marginTop: space.lg }} />
      ) : ride ? (
        <>
          <JobCard job={ride} sharing={sharing?.bookingId === ride.id} />
          <PickupMap job={ride} />
        </>
      ) : (
        <Card>
          <Ionicons name="car-outline" size={32} color={colors.textFaint} />
          <AppText weight="bold" variant="heading">
            {t.jobs.noActive}
          </AppText>
          <AppText color={colors.textMuted}>{t.jobs.noActiveBody}</AppText>
        </Card>
      )}

      <View style={styles.bottom}>
        <Button
          title={t.jobs.callOffice}
          icon="call"
          variant="outline"
          onPress={() => void Linking.openURL(`tel:+91${env.officePhone}`)}
        />
        <Button
          title={t.jobs.logout}
          icon="log-out-outline"
          variant="ghost"
          compact
          onPress={confirmLogout}
        />
      </View>
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.lg,
    paddingBottom: space.md,
  },
  bottom: { gap: space.sm, marginTop: space.xl },
}));
