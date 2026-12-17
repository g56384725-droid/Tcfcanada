import React from 'react';
import { Moon, Sun, User, Wifi, WifiOff } from 'lucide-react';
import type { UserAccount } from '../types/tcf';
import { PWAInstallButton } from './PWAInstallButton';

interface WorkspaceToolbarProps {
  user: UserAccount;
  theme: 'light' | 'dark';
  isOnline: boolean;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onChangeTargetNclc: (target: number) => void;
}

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({
  user,
  theme,
  isOnline,
  onToggleTheme,
  onOpenAuth,
  onChangeTargetNclc,
}) => {
  return (
    <div className="border-b border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-2 font-medium text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span>{user.name}</span>
            <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
            <span className="text-blue-700 dark:text-blue-400 underline-offset-2 hover:underline">
              {user.isDemo ? 'Compte démo (Changer)' : 'Profil'}
            </span>
          </button>

          <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>

          <label className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
            <span>Objectif :</span>
            <select
              value={user.targetNclc}
              onChange={(e) => onChangeTargetNclc(Number(e.target.value))}
              aria-label="Objectif NCLC"
              className="rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
            >
              <option value={7}>NCLC 7 (B2)</option>
              <option value={8}>NCLC 8 (B2+/C1)</option>
              <option value={9}>NCLC 9 (C1)</option>
              <option value={10}>NCLC 10+ (C1/C2)</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
              isOnline ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {isOnline ? (
              <>
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                <span>En ligne</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hors-ligne actif</span>
              </>
            )}
          </div>

          <PWAInstallButton />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mode clair</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mode sombre</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
