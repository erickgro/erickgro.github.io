/* Connects Tailwind class names (bg-surface, text-muted, ...) to the tokens in css/theme.css.
   You normally don't need to edit this file: change the colors in theme.css instead. */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;
tailwind.config = {
  theme: {
    extend: {
      colors: {
        background: token('background'),
        surface: token('surface'),
        'surface-2': token('surface-2'),
        border: token('border'),
        player: token('player'),
        foreground: token('foreground'),
        muted: token('muted'),
        primary: token('primary'),
        'primary-fg': token('primary-fg'),
        success: token('success'),
        danger: token('danger'),
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: {
        xl: 'var(--radius)',
        '2xl': 'calc(var(--radius) + 6px)',
      },
    },
  },
};
