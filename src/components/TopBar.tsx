import { Github, Moon, Sun } from 'lucide-react';
import type { Lang, TranslationDict } from '../i18n/translations';

export type AppView = 'map' | 'rankings' | 'compare' | 'methodology';

interface TopBarProps {
  t: TranslationDict;
  lang: Lang;
  isDark: boolean;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  compareCount: number;
  onResetMap: () => void;
}

export function TopBar({
  t,
  lang,
  isDark,
  onToggleTheme,
  onToggleLang,
  activeView,
  onChangeView,
  compareCount,
  onResetMap,
}: TopBarProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'map', label: t.navMap },
    { id: 'rankings', label: t.navRankings },
    {
      id: 'compare',
      label: compareCount > 0 ? `${t.navCompare} (${compareCount})` : t.navCompare,
    },
    { id: 'methodology', label: t.navMethodology },
  ];

  return (
    <header className="h-14 shrink-0 bg-[#FCFBF7] dark:bg-[#181F1D] border-b border-[#D8D0C1] dark:border-[#2E3834] px-4 lg:px-6 flex items-center justify-between gap-4 lg:gap-8 z-30">
      {/* Zone 1: Single-line logo & brand wordmark */}
      <button
        type="button"
        onClick={() => {
          onChangeView('map');
          onResetMap();
        }}
        className="flex items-center gap-2.5 text-left group whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6B45]"
      >
        <img
          src={
            isDark
              ? `${import.meta.env.BASE_URL}assets/brand/transparent_white_logo_72bdfb0c.png`
              : `${import.meta.env.BASE_URL}assets/brand/transparent_black_logo_9a884eb0.png`
          }
          alt="Logo"
          className="h-9 w-9 object-contain shrink-0"
        />
        <span className="font-display text-lg lg:text-xl font-semibold tracking-tight text-[#1C2321] dark:text-[#ECE9E0] group-hover:text-[#1B6B45] dark:group-hover:text-[#4CD38A] transition-colors">
          {t.brandTitle}
        </span>
      </button>

      {/* Zone 2: Concise single-line navigation links */}
      <nav className="flex items-center gap-5 lg:gap-7 overflow-x-auto" aria-label="Primary navigation">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeView(item.id)}
              className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6B45] ${
                isActive
                  ? 'text-[#1C2321] dark:text-[#ECE9E0] font-semibold'
                  : 'text-[#59635E] dark:text-[#9CA5A0] hover:text-[#1C2321] dark:hover:text-[#ECE9E0]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1B6B45] dark:bg-[#4CD38A]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Author GitHub, Theme toggle, Language switch & Primary reset action */}
      <div className="flex items-center gap-2 shrink-0">
        <a
          href="https://github.com/caganaydinoglu"
          target="_blank"
          rel="noopener noreferrer"
          title="Çağan Aydınoğlu (github.com/caganaydinoglu)"
          aria-label="Çağan Aydınoğlu GitHub"
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#4C5652] dark:text-[#CBD3CE] border border-[#D8D0C1] dark:border-[#2E3834] rounded hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] hover:text-[#1C2321] dark:hover:text-[#ECE9E0] transition-colors whitespace-nowrap shrink-0"
        >
          <Github className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden xl:inline">Çağan Aydınoğlu</span>
        </a>
        <button
          type="button"
          onClick={onToggleTheme}
          title={
            lang === 'tr'
              ? isDark
                ? 'Gündüz Moduna Geç'
                : 'Gece Moduna Geç'
              : isDark
              ? 'Switch to Light Mode'
              : 'Switch to Dark Mode'
          }
          aria-label={
            lang === 'tr'
              ? isDark
                ? 'Gündüz Moduna Geç'
                : 'Gece Moduna Geç'
              : isDark
              ? 'Switch to Light Mode'
              : 'Switch to Dark Mode'
          }
          className="p-1.5 text-[#4C5652] dark:text-[#CBD3CE] border border-[#D8D0C1] dark:border-[#2E3834] rounded hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] hover:text-[#1C2321] dark:hover:text-[#ECE9E0] transition-colors shrink-0 cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={onToggleLang}
          aria-label={lang === 'tr' ? 'Switch to English' : 'Türkçeye geç'}
          className="px-3 py-1.5 text-xs font-mono-tabular font-medium text-[#4C5652] dark:text-[#CBD3CE] border border-[#D8D0C1] dark:border-[#2E3834] rounded hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] hover:text-[#1C2321] dark:hover:text-[#ECE9E0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {lang === 'tr' ? 'TR / EN' : 'EN / TR'}
        </button>
        <button
          type="button"
          onClick={() => {
            onChangeView('map');
            onResetMap();
          }}
          className="hidden sm:inline-flex px-4 py-1.5 text-xs font-semibold text-[#FCFBF7] dark:text-[#111615] bg-[#1C2321] dark:bg-[#ECE9E0] rounded hover:bg-[#313B38] dark:hover:bg-[#D8D2C5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.primaryActionReset}
        </button>
      </div>
    </header>
  );
}
