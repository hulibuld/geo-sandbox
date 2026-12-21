// src/ui/CitationsModal.jsx —— 公式与出处弹层：按模块分组展示 CITATIONS 全部已发表文献。
import { useEffect } from 'preact/hooks';
import { useStore } from '../store/hooks.js';
import { CITATIONS } from '../core/citations.js';
import { t } from '../i18n/index.js';
import { closeModal } from '../store/geoActions.js';
import Icon from './icons.jsx';

const GROUPS = [
  ['citations.group.debris', ['yu2025', 'yu2016', 'du2021', 'chow1959']],
  ['citations.group.slope', ['wittler1993', 'ocallaghan1984', 'skempton1957', 'jin2003']],
  ['citations.group.erosion', ['liu2024', 'huang2022', 'koenker2001', 'whipple1999', 'cao2017']],
];

export default function CitationsModal() {
  const s = useStore();
  useEffect(() => {
    if (s.modal !== 'citations') return undefined;
    const onKey = (e) => { if (e.key === 'Escape') closeModal(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s.modal]);
  if (s.modal !== 'citations') return null;
  const listed = new Set();
  const groups = GROUPS.map(([key, ids]) => ({
    key,
    items: ids.map((id) => CITATIONS[id]).filter(Boolean).map((c) => { listed.add(c.url); return c; }),
  }));
  const rest = Object.values(CITATIONS).filter((c) => !listed.has(c.url));
  if (rest.length) groups.push({ key: 'citations.group.erosion', items: rest });
  return (
    <div class="modal-mask" role="dialog" aria-modal="true" aria-label={t('citations.title')} onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
      <div class="modal-card modal-narrow">
        <header class="modal-head">
          <h2>{t('citations.title')}</h2>
          <button type="button" class="icon-btn" aria-label={t('win.close')} onClick={closeModal}><Icon name="close" size={14} /></button>
        </header>
        <p class="modal-note">{t('citations.note')}</p>
        <div class="citations">
          {groups.map((g) => (
            <section key={g.key}>
              <h3>{t(g.key)}</h3>
              <ul>
                {g.items.map((c) => (
                  <li key={c.url}>
                    <strong>{c.authors}（{c.year}）{c.journal}</strong>
                    <a href={c.url} target="_blank" rel="noreferrer">{c.title}</a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
