/** The first page after installing: "run in the background" first, then job alerts, then location; Continue goes on once. */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { Linking, Platform } from 'react-native';

import SetupScreen from '@/app/setup';
import { setupDone } from '@/data/setup';
import { I18nProvider } from '@/i18n';
import { ThemeProvider } from '@/theme';

jest.mock('expo-router', () => ({ router: { replace: jest.fn() } }));

const loc = Location as unknown as { getForegroundPermissionsAsync: jest.Mock };

const show = (lang: 'en' | 'hi' = 'en') =>
  render(
    <ThemeProvider scheme="light">
      <I18nProvider initial={lang}>
        <SetupScreen />
      </I18nProvider>
    </ThemeProvider>,
  );

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  jest.replaceProperty(Platform, 'OS', 'android');
  loc.getForegroundPermissionsAsync = jest.fn(async () => ({ status: 'undetermined', canAskAgain: true }));
});

test('the background step comes first, then alerts, then location', async () => {
  await show();
  const ids = screen.getAllByTestId(/^setup-(background|alerts|location)$/).map((n) => n.props.testID);
  expect(ids).toEqual(['setup-background', 'setup-alerts', 'setup-location']);
  expect(screen.getByText('1. Let DriveBuddy run in the background')).toBeOnTheScreen();
});

test('the background button opens the app settings and ticks the step', async () => {
  const open = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  await show();
  await fireEvent.press(screen.getByTestId('setup-background-go'));
  expect(open).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId('setup-background-go')).toBeNull();
});

test('location asks the phone, and a grant ticks it', async () => {
  await show();
  loc.getForegroundPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true });
  await fireEvent.press(screen.getByTestId('setup-location-go'));
  expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId('setup-location-go')).toBeNull();
});

test('Continue remembers it, so the page shows only once', async () => {
  await show();
  expect(await setupDone()).toBe(false);
  await fireEvent.press(screen.getByTestId('setup-next'));
  expect(await setupDone()).toBe(true);
  expect(router.replace).toHaveBeenCalledWith('/');
});

test('in Hindi too', async () => {
  await show('hi');
  expect(screen.getByText('फ़ोन तैयार करें')).toBeOnTheScreen();
});
