import { COPY } from '../../copy';
import { formatRoute, SETTINGS_SECTIONS, type Route } from '../../state/route';
import { SettingsLink } from './settings-link';

/** The parts of settings: a column beside the content when there is room, a row above it when there is not. */
export function SettingsMenu({ route }: { route: Route }) {
  const text = COPY.settings;
  return (
    <nav aria-label={text.menuLabel}>
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {SETTINGS_SECTIONS.map((section) => (
          <li key={section}>
            <SettingsLink
              href={formatRoute({ ...route, tab: 'settings', section })}
              current={section === route.section}
            >
              {text.sections[section]}
            </SettingsLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
