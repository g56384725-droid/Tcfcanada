import React, { useRef, useState } from 'react';
import { CheckCircle2, Download, HardDrive, Loader2, Upload, Volume2, Wifi, WifiOff } from 'lucide-react';
import type { MockTestSeries, UserAccount } from '../types/tcf';
import { audioPlayer } from '../services/audioPlayer';
import {
  exportUserProgressJSON,
  importUserProgressJSON,
  saveOfflinePack,
} from '../services/offlineStore';
import { PWAInstallButton } from './PWAInstallButton';

interface OfflineHubViewProps {
  user: UserAccount;
  isOnline: boolean;
  seriesList: MockTestSeries[];
  offlinePackIds: string[];
  cachedAudioCount: number;
  onPacksUpdated: () => Promise<void>;
  onProgressImported: () => Promise<void>;
}

export const OfflineHubView: React.FC<OfflineHubViewProps> = ({
  user,
  isOnline,
  seriesList,
  offlinePackIds,
  cachedAudioCount,
  onPacksUpdated,
  onProgressImported,
}) => {
  const [syncingPacks, setSyncingPacks] = useState(false);
  const [syncingAudio, setSyncingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState({ done: 0, total: 0 });
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDownloadAllPacks = async () => {
    setSyncingPacks(true);
    setStatusMessage('');
    try {
      for (const series of seriesList) {
        await saveOfflinePack(series);
      }
      await onPacksUpdated();
      setStatusMessage('Les 3 séries complètes (CO, CE, EE, EO) sont enregistrées dans votre espace hors-ligne.');
    } finally {
      setSyncingPacks(false);
    }
  };

  const handlePrefetchAudio = async () => {
    if (!isOnline) {
      setStatusMessage('Une connexion internet est requise pour pré-télécharger les voix haute définition. La synthèse vocale locale reste disponible hors-ligne.');
      return;
    }
    setSyncingAudio(true);
    setStatusMessage('');

    const allCo = seriesList.flatMap((s) => s.coQuestions).filter((q) => Boolean(q.audioScript));
    const targetQuestions = allCo.slice(0, 15); // Prefetch first 15 priority tracks cleanly
    setAudioProgress({ done: 0, total: targetQuestions.length });

    let successCount = 0;
    for (let i = 0; i < targetQuestions.length; i++) {
      const q = targetQuestions[i];
      const ok = await audioPlayer.prefetchAudio(q.id, q.audioScript!, q.audioVoice, q.audioStyle);
      if (ok) successCount++;
      setAudioProgress({ done: i + 1, total: targetQuestions.length });
    }

    await onPacksUpdated();
    setSyncingAudio(false);
    setStatusMessage(
      successCount > 0
        ? `${successCount} pistes audio haute définition mises en cache pour l’écoute sans réseau.`
        : 'Le serveur TTS n’a pas retourné de pistes audio ; le moteur de synthèse vocale du navigateur assurera automatiquement le mode hors-ligne.',
    );
  };

  const handleExport = async () => {
    const json = await exportUserProgressJSON(user.id);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `captcf-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const count = await importUserProgressJSON(user.id, text);
      await onProgressImported();
      setStatusMessage(`${count} résultat(s) importé(s) avec succès dans votre profil.`);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Échec de l’importation.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Application Web Progressive (PWA) · Stockage IndexedDB local
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-slate-950 dark:text-white">
          Entraînement hors-ligne et synchronisation
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Préparez votre TCF Canada dans le métro, en avion ou sans forfait de données. Toutes vos épreuves,
          chronomètres et corrections fonctionnent localement sur votre appareil.
        </p>
      </div>

      {/* Status Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Connectivité</span>
            {isOnline ? <Wifi className="h-4 w-4 text-emerald-600" /> : <WifiOff className="h-4 w-4 text-amber-600" />}
          </div>
          <p className="mt-2 text-lg font-semibold text-slate-950 dark:text-white">
            {isOnline ? 'En ligne' : 'Mode hors-ligne actif'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Séries enregistrées</span>
            <HardDrive className="h-4 w-4 text-blue-700 dark:text-blue-400" />
          </div>
          <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-slate-950 dark:text-white">
            {offlinePackIds.length}/{seriesList.length} séries
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Pistes audio en cache</span>
            <Volume2 className="h-4 w-4 text-blue-700 dark:text-blue-400" />
          </div>
          <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-slate-950 dark:text-white">
            {cachedAudioCount} extraits HD
          </p>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs font-medium text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
          {statusMessage}
        </div>
      )}

      {/* Actions */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            1. Préparer les tests pour le hors-ligne
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Enregistrez les banques complètes de questions (Compréhension Orale, Compréhension Écrite, Expression Écrite et Orale) ainsi que les pistes audio dans le cache persistant du navigateur.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={syncingPacks}
              onClick={() => void handleDownloadAllPacks()}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
            >
              {syncingPacks ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              <span>Télécharger les 3 séries</span>
            </button>

            <button
              type="button"
              disabled={syncingAudio}
              onClick={() => void handlePrefetchAudio()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {syncingAudio ? <Loader2 className="h-4 w-4 animate-spin" /> : <Volume2 className="h-4 w-4" />}
              <span>
                {syncingAudio
                  ? `Mise en cache (${audioProgress.done}/${audioProgress.total})`
                  : 'Pré-charger l’audio HD'}
              </span>
            </button>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <PWAInstallButton />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Note : même sans pré-chargement audio HD, la synthèse vocale française intégrée à votre appareil reste disponible à 100 % hors-ligne.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            2. Sauvegarde et portabilité des progrès
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Exportez votre historique complet d’examens et vos scores NCLC au format JSON pour les restaurer sur un autre téléphone ou ordinateur.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void handleExport()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Exporter mes résultats (.json)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span>Importer une sauvegarde</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={(e) => void handleImport(e)}
              className="hidden"
            />
          </div>

          <ul className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Service Worker actif : l’application s’ouvre sans connexion internet</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Corrections QCM et grille analytique EE/EO exécutées localement</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
