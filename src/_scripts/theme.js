export const drinks = {
  auto: ['cappuccino', 'Cappuccino', 'same as your system'],
  dark: ['coffee', 'Espresso', 'dark'],
  light: ['milk', 'Latte', 'light'],
};

// From "auto", the first click always goes to the opposite of the system, so something happens.
export function next(now, systemIsDark) {
  const [other, same] = systemIsDark ? ['light', 'dark'] : ['dark', 'light'];
  return { auto: other, [other]: same, [same]: 'auto' }[now];
}

export function label(now, systemIsDark) {
  const [, name, what] = drinks[now];
  const [, nextName, nextWhat] = drinks[next(now, systemIsDark)];
  return `Theme: ${name}, ${what}. Change to ${nextName}, ${nextWhat}.`;
}
