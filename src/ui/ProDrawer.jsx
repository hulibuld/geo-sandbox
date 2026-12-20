import { t } from '../i18n/index.js';
import { toggleDrawer } from '../store/sandboxStore.js';
import { cycleLocaleAction } from '../store/geoActions.js';
import DrawerTabs from './DrawerTabs.jsx';

export default function ProDrawer({ state }) {
  return (
    <aside class="pro-wrap">
      <div class="pro-buttons">
        <button type="button" class="btn-mech locale-pill" onClick={() => cycleLocaleAction()}>
          {t('locale.' + state.locale)}
        </button>
        <button
          type="button"
          class={'btn-mech drawer-toggle' + (state.drawerOpen ? ' is-open' : '')}
          aria-expanded={state.drawerOpen}
          onClick={() => toggleDrawer()}
        >
          {t('drawer.toggle')}
        </button>
      </div>
      {state.drawerOpen && (
        <div class="pro-drawer panel-box">
          <DrawerTabs state={state} />
        </div>
      )}
    </aside>
  );
}
