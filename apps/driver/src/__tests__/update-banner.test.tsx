/** "New version ready — Update", as in the customer app: a driver who stays Online gets new versions too. */

import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Updates from 'expo-updates';
import type { ReactElement } from 'react';

import { LiveUpdateBanner } from '@/components/UpdateBanner';
import { I18nProvider } from '@/i18n';
import { ThemeProvider } from '@/theme';

jest.mock('expo-updates', () => ({
  isEnabled: true,
  useUpdates: jest.fn(),
  checkForUpdateAsync: jest.fn(async () => ({})),
  fetchUpdateAsync: jest.fn(async () => ({})),
  reloadAsync: jest.fn(async () => {}),
}));

const state = (
  s: Partial<{ isUpdateAvailable: boolean; isUpdatePending: boolean; isDownloading: boolean }>,
) =>
  (Updates.useUpdates as jest.Mock).mockReturnValue({
    isUpdateAvailable: false,
    isUpdatePending: false,
    isDownloading: false,
    ...s,
  });

const show = (ui: ReactElement, lang: 'en' | 'hi' = 'en') =>
  render(
    <ThemeProvider scheme="light">
      <I18nProvider initial={lang}>{ui}</I18nProvider>
    </ThemeProvider>,
  );

beforeEach(() => jest.clearAllMocks());

test('found: it downloads by itself, no note yet', async () => {
  state({ isUpdateAvailable: true });
  await show(<LiveUpdateBanner />);
  expect(Updates.fetchUpdateAsync).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId('update-banner')).toBeNull();
});

test('downloaded: the note says so, and Update restarts on the new version', async () => {
  state({ isUpdateAvailable: true, isUpdatePending: true });
  await show(<LiveUpdateBanner />);
  expect(screen.getByText('New version ready')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('update-now'));
  expect(Updates.reloadAsync).toHaveBeenCalledTimes(1);
});

test('in Hindi too', async () => {
  state({ isUpdatePending: true });
  await show(<LiveUpdateBanner />, 'hi');
  expect(screen.getByText('नया वर्ज़न तैयार है')).toBeOnTheScreen();
});
