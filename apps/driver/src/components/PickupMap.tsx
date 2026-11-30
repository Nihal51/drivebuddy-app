/**
 * The customer's pin on a small map, from OpenStreetMap tiles (as the
 * website's and the customer app's pickup map); tap it for directions in
 * Google Maps. Nothing when the customer did not pin the spot: Navigate then
 * goes to the typed address.
 */

import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Linking, Pressable, View } from 'react-native';

import { type Job, navigateUrl } from '@/data/jobs';
import { useI18n } from '@/i18n';
import { makeStyles, radius, space, useTheme } from '@/theme';

import { AppText } from './AppText';

const ZOOM = 16;
const TILE = 256;
// OpenStreetMap's tile policy: say which app is asking.
const HEADERS = { 'User-Agent': 'DriveBuddyDriver/1.1 (+https://thedrivebuddy.in)' };

/** Where a point is in tile units at `zoom` (Web Mercator, as every web map). */
export function tileAt(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const n = 2 ** zoom;
  const r = (lat * Math.PI) / 180;
  return { x: ((lng + 180) / 360) * n, y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n };
}

export function PickupMap({ job }: { job: Pick<Job, 'pickup' | 'pickupGeo' | 'city'> }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const styles = useStyles();
  if (!job.pickupGeo) return null;
  const { x, y } = tileAt(job.pickupGeo.lat, job.pickupGeo.lng, ZOOM);
  const [tx, ty] = [Math.floor(x), Math.floor(y)];
  // 3 × 3 tiles around the pin's tile, moved so the pin sits in the middle of the box.
  const tiles = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => ({ dx, dy })));
  return (
    <Pressable
      onPress={() => void Linking.openURL(navigateUrl(job))}
      accessibilityRole="button"
      accessibilityLabel={t.job.navigate}
      style={styles.box}
      testID="pickup-map"
    >
      <View style={[styles.grid, { marginLeft: -(x - tx + 1) * TILE, marginTop: -(y - ty + 1) * TILE }]}>
        {tiles.map(({ dx, dy }) => (
          <Image
            key={`${dx},${dy}`}
            source={{
              uri: `https://tile.openstreetmap.org/${ZOOM}/${tx + dx}/${ty + dy}.png`,
              headers: HEADERS,
            }}
            style={{
              position: 'absolute',
              left: (dx + 1) * TILE,
              top: (dy + 1) * TILE,
              width: TILE,
              height: TILE,
            }}
          />
        ))}
      </View>
      <Ionicons name="location" size={44} color={colors.danger} style={styles.pin} />
      <View style={styles.credit}>
        <AppText variant="small" color="#333">
          © OpenStreetMap
        </AppText>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  box: { height: 200, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: c.surface },
  grid: { position: 'absolute', left: '50%', top: '50%', width: 3 * TILE, height: 3 * TILE },
  // The pin's point on the spot: half its width left, its whole height up.
  pin: { position: 'absolute', left: '50%', top: '50%', marginLeft: -22, marginTop: -44 },
  credit: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.8)',
    paddingHorizontal: space.xs,
  },
}));
