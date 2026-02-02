import { useColorScheme } from 'react-native';
import { useAppSelector } from './useStore';
import { COLORS } from '../constants';

export type ThemeColors = typeof COLORS.light;

export function useTheme() {
  const systemColorScheme = useColorScheme();
  const { settings } = useAppSelector((state) => state.settings);

  // Determine which theme to use
  const colorScheme =
    settings.theme === 'system' ? systemColorScheme : settings.theme;
  const isDark = colorScheme === 'dark';

  // Get colors for current theme
  const colors: ThemeColors = isDark ? COLORS.dark : COLORS.light;

  return {
    isDark,
    colors,
    colorScheme,
  };
}
