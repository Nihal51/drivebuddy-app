/**
 * Rides: new job offers (Accept), the ones he took that are waiting for the
 * office's call (from his offers, without customer details) and every job
 * DriveBuddy has confirmed for him, live. Home shows only the one he is on.
 */

import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { type Driver, useDriverAuth } from '@/auth/DriverAuth';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { JobCard } from '@/components/JobCard';
import { OffersSection } from '@/components/OffersSection';
import { Screen } from '@/components/Screen';
import { WaitingCard } from '@/components/WaitingCard';
import { type Job, watchJobs } from '@/data/jobs';
import { readMyRecord } from '@/data/me';
import { type Offer, waitingOffers, watchMyOffers } from '@/data/offers';
import { useI18n } from '@/i18n';
import { useSharing } from '@/tracking/useSharing';
import { space, useTheme } from '@/theme';

export default function RidesScreen() {
  const { state } = useDriverAuth();
  // Home, the first tab, shows the spinner and sends a logged-out driver to the login.
  if (state.status !== 'in') return null;
  return <Rides driver={state.driver} />;
}

function Rides({ driver }: { driver: Driver }) {
  const { phone, driverId, uid } = driver;
  const { t } = useI18n();
  const { colors } = useTheme();
  const sharing = useSharing();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(0);
  const [myOffers, setMyOffers] = useState<Offer[]>([]);
  const [myCity, setMyCity] = useState('');

  useEffect(() => {
    return watchJobs(phone, driverId, (list) => {
      setFailed(!list);
      if (list) setJobs(list);
    });
  }, [phone, driverId, round]);

  useEffect(() => watchMyOffers(driverId, (list) => setMyOffers(list ?? [])), [driverId, round]);
  useEffect(() => {
    let alive = true;
    void readMyRecord(driverId).then((r) => alive && setMyCity(r?.city ?? ''));
    return () => {
      alive = false;
    };
  }, [driverId]);

  // Until his confirmed jobs have loaded, a confirmed one would show as waiting for a moment.
  const knownJobs = jobs ?? (failed ? [] : null);
  const waiting = knownJobs
    ? waitingOffers(
        myOffers,
        knownJobs.map((j) => j.id),
        { driverId, phone },
      )
    : [];

  return (
    <Screen edges={['top']} refreshing={false} onRefresh={() => setRound((r) => r + 1)}>
      <View style={{ paddingTop: space.lg, paddingBottom: space.md }}>
        <AppText variant="display" weight="heavy">
          {t.jobs.title}
        </AppText>
      </View>

      <OffersSection driver={driver} show="offers" />

      {waiting.map((o) => (
        <WaitingCard key={o.id} offer={o} myCity={myCity} me={{ driverId, phone, uid }} />
      ))}

      {failed ? (
        <Card tone="cream">
          <AppText>{t.jobs.loadFailed}</AppText>
        </Card>
      ) : null}

      {jobs === null && !failed ? (
        <ActivityIndicator color={colors.amber} style={{ marginTop: space.xl }} />
      ) : null}

      {jobs && jobs.length === 0 && waiting.length === 0 ? (
        <Card>
          <Ionicons name="car-outline" size={32} color={colors.textFaint} />
          <AppText weight="bold" variant="heading">
            {t.jobs.empty}
          </AppText>
          <AppText color={colors.textMuted}>{t.jobs.emptyBody}</AppText>
        </Card>
      ) : null}

      {(jobs ?? []).map((job) => (
        <JobCard key={job.id} job={job} sharing={sharing?.bookingId === job.id} />
      ))}
    </Screen>
  );
}
