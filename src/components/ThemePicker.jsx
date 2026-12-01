import { THEMES, useTheme } from '../lib/theme.js';

export default function ThemePicker({ compact = false }) {
  const [theme, setTheme] = useTheme();
  const labelId = compact ? 'theme-label-side' : 'theme-label-page';

  return (
    <div className={'theme-picker' + (compact ? ' theme-picker-side' : '')}>
      <div className="theme-label" id={labelId}>Theme</div>
      <div className="theme-options" role="radiogroup" aria-labelledby={labelId}>
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={theme === t.id}
            className={'theme-option' + (theme === t.id ? ' selected' : '')}
            onClick={() => setTheme(t.id)}
            title={t.label}
          >
            <span
              className="theme-swatch"
              style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }}
              aria-hidden="true"
            />
            <span className="theme-name">{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
