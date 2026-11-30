import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import { fonts, useTheme } from '@/theme';

/** The driver's tabs, as in the Uber driver app: Home (the ride he is on), Rides (everything else), Earnings. */
export default function TabsLayout() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const labelFont = lang === 'hi' ? { fontWeight: '700' as const } : { fontFamily: fonts.bold };
  const titleFont = lang === 'hi' ? { fontWeight: '800' as const } : { fontFamily: fonts.heavy };
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.amberText,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { ...labelFont, fontSize: 12, lineHeight: lang === 'hi' ? 18 : 16 },
        // Room for the icon and a full label in either language (Hindi letters are
        // taller), above the phone's gesture bar.
        tabBarStyle: {
          backgroundColor: colors.bar,
          borderTopColor: colors.line,
          height: 68 + insets.bottom,
          paddingTop: 4,
          paddingBottom: 4 + insets.bottom,
        },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.jobs.home,
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="rides"
        options={{
          title: t.jobs.title,
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons name={focused ? 'car' : 'car-outline'} color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="earnings"
        options={{
          title: t.earnings.title,
          // The header it had as a page of its own.
          headerShown: true,
          headerTintColor: colors.text,
          headerTitleStyle: { ...titleFont, fontSize: 17, color: colors.text },
          headerStyle: { backgroundColor: colors.bar },
          headerShadowVisible: false,
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons name={focused ? 'wallet' : 'wallet-outline'} color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
