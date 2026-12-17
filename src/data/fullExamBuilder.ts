import type { CEFRLevel, MCQQuestion } from '../types/tcf';

const LEVEL_QUOTAS: Array<{ level: CEFRLevel; count: number; defaultWeight: number }> = [
  { level: 'A1', count: 5, defaultWeight: 1 },
  { level: 'A2', count: 7, defaultWeight: 1 },
  { level: 'B1', count: 10, defaultWeight: 2 },
  { level: 'B2', count: 9, defaultWeight: 2 },
  { level: 'C1', count: 5, defaultWeight: 3 },
  { level: 'C2', count: 3, defaultWeight: 3 },
];

function rotateBySeed<T>(items: T[], seed: number): T[] {
  if (items.length <= 1) return items;
  const offset = ((seed * 7 + 3) % items.length + items.length) % items.length;
  return [...items.slice(offset), ...items.slice(0, offset)];
}

function questionSignature(q: MCQQuestion): string {
  return (q.audioScript || q.passageText || q.prompt).slice(0, 72).toLowerCase();
}

/**
 * Assembles an authentic 39-question TCF Canada paper (5 A1, 7 A2, 10 B1, 9 B2, 5 C1, 3 C2)
 * prioritizing topic-specific primary questions first, then filling remaining CEFR slots
 * deterministically from the curated pool without duplicates.
 */
export function assembleFullTcfPaper(
  prefix: string,
  primaryQuestions: MCQQuestion[],
  poolQuestions: MCQQuestion[],
  seed: number,
  preferredCategories: string[] = [],
): MCQQuestion[] {
  const usedSignatures = new Set<string>();
  const result: MCQQuestion[] = [];
  const lowerPrefs = preferredCategories.map((c) => c.toLowerCase());

  const isPreferred = (q: MCQQuestion) => {
    const cat = q.category.toLowerCase();
    return lowerPrefs.some((p) => cat.includes(p));
  };

  for (const quota of LEVEL_QUOTAS) {
    const slotItems: MCQQuestion[] = [];

    const primaryForLevel = primaryQuestions.filter((q) => q.level === quota.level);
    for (const q of primaryForLevel) {
      if (slotItems.length >= quota.count) break;
      const sig = questionSignature(q);
      if (!usedSignatures.has(sig)) {
        usedSignatures.add(sig);
        slotItems.push(q);
      }
    }

    if (slotItems.length < quota.count) {
      const poolForLevel = poolQuestions.filter((q) => q.level === quota.level);
      const preferredPool = rotateBySeed(
        poolForLevel.filter((q) => isPreferred(q)),
        seed,
      );
      const generalPool = rotateBySeed(
        poolForLevel.filter((q) => !isPreferred(q)),
        seed + 2,
      );

      for (const q of [...preferredPool, ...generalPool]) {
        if (slotItems.length >= quota.count) break;
        const sig = questionSignature(q);
        if (!usedSignatures.has(sig)) {
          usedSignatures.add(sig);
          slotItems.push(q);
        }
      }
    }

    // Fallback in case a level quota still needs items from adjacent levels
    if (slotItems.length < quota.count) {
      for (const q of rotateBySeed(poolQuestions, seed)) {
        if (slotItems.length >= quota.count) break;
        const sig = questionSignature(q);
        if (!usedSignatures.has(sig)) {
          usedSignatures.add(sig);
          slotItems.push({ ...q, level: quota.level, weight: quota.defaultWeight });
        }
      }
    }

    result.push(...slotItems);
  }

  return result.map((q, index) => ({
    ...q,
    id: `${prefix}-q${index + 1}`,
    number: index + 1,
  }));
}
