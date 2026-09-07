const toggleLabels = {
  auto: 'Theme follows system. Switch to dark theme.',
  dark: 'Dark theme active. Switch to light theme.',
  light: 'Light theme active. Follow system theme.',
};

export function themeToggleLabel(theme) {
  return toggleLabels[theme];
}
