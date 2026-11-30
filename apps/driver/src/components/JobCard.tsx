/** One of his confirmed jobs as a card (Home's ride, the Rides list): tap it for the job screen. */

import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import type { Job } from '@/data/jobs';
import { useI18n } from '@/i18n';
import { formatPreferred, packageName } from '@/i18n/format';
import { makeStyles, radius, space, useTheme } from '@/theme';

import { AppText } from './AppText';

export function JobCard({ job, sharing }: { job: Job; sharing: boolean }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/job/[id]', params: { id: job.id } })}
      style={({ pressed }) => [styles.job, pressed && { backgroundColor: colors.surfacePressed }]}
      accessibilityRole="button"
      testID={`job-${job.id}`}
    >
      <View style={styles.jobTop}>
        <AppText weight="bold" variant="heading" style={{ flex: 1 }}>
          {packageName(t, job.packageId)}
        </AppText>
        {job.ref ? (
          <AppText variant="small" color={colors.textFaint}>
            {job.ref}
          </AppText>
        ) : null}
      </View>
      <AppText color={colors.amberText} weight="bold">
        {formatPreferred(t, job.preferredTime)}
      </AppText>
      <AppText color={colors.textMuted} numberOfLines={2}>
        {job.name} · {job.pickup}
      </AppText>
      {job.trip?.to ? (
        <AppText variant="small" color={colors.textMuted}>
          {t.job.tripTo(job.trip.to)}
        </AppText>
      ) : null}
      {sharing ? (
        <View style={styles.badge}>
          <Ionicons name="navigate" size={14} color={colors.success} />
          <AppText variant="small" weight="bold" color={colors.success}>
            {t.jobs.sharing}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  job: { backgroundColor: c.surface, borderRadius: radius.lg, padding: space.lg, gap: space.xs },
  jobTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    alignSelf: 'flex-start',
    backgroundColor: c.successSoft,
    borderRadius: radius.pill,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    marginTop: space.xs,
  },
}));
