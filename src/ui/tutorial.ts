import { DEFAULT_BINDINGS, type ActionBindings } from '@/input/actions';
import { crewPowerTip, keyboardTip } from '@/content/controls';
import type { CrewPower } from '@/campaign/session';

export type TutorialAction = 'move' | 'jump' | 'attack' | 'power' | 'pause';

export type TutorialDevice = 'keyboard' | 'gamepad' | 'touch';

// Older saves record a single power press. It cannot tell us which tricks actually worked.
export type TutorialProgress = Record<TutorialAction, boolean> & { usedPowers?: CrewPower[] };

export interface TutorialCue {
  action: TutorialAction;
  text: string;
}

interface TutorialStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): unknown;
}

const TUTORIAL_STORAGE_KEY = 'killercorn.tutorial.v1';

export const DEFAULT_TUTORIAL_PROGRESS: TutorialProgress = {
  move: false,
  jump: false,
  attack: false,
  power: false,
  pause: false,
};

const LABELS = {
  gamepad: {
    move: 'MOVE • LEFT STICK',
    jump: 'JUMP • A BUTTON',
    attack: 'SWING • B BUTTON',
    power: 'CREW POWER • X BUTTON',
    pause: 'FIELD BREAK • MENU',
  },
  touch: {
    move: 'MOVE • HOLD LEFT/RIGHT',
    jump: 'JUMP • TAP JUMP',
    attack: 'SWING • TAP SWING',
    power: 'CREW POWER • TAP CREW',
    pause: 'FIELD BREAK • TAP PAUSE',
  },
};

export function learnTutorialAction(
  progress: TutorialProgress,
  action: TutorialAction,
  usedPower?: CrewPower,
): TutorialProgress {
  if (action === 'power' && usedPower) {
    const used = progress.usedPowers ?? [];
    return used.includes(usedPower) ? progress : { ...progress, power: true, usedPowers: [...used, usedPower] };
  }
  if (progress[action]) return progress;
  return { ...progress, [action]: true };
}

export function nextTutorialCue(
  progress: TutorialProgress,
  device: TutorialDevice,
  power: boolean | CrewPower,
  bindings: ActionBindings = DEFAULT_BINDINGS,
): TutorialCue | undefined {
  const order: TutorialAction[] = ['move', 'jump', 'attack'];
  if (typeof power === 'string' && !progress.usedPowers?.includes(power)) {
    return { action: 'power', text: crewPowerTip(power, device, bindings) };
  }
  if (power === true) order.push('power');
  order.push('pause');

  const action = order.find((candidate) => !progress[candidate]);
  if (!action) return undefined;
  return { action, text: device === 'keyboard' ? keyboardTip(action, bindings) : LABELS[device][action] };
}

function browserStorage(): TutorialStorage | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const storage = window.localStorage;
    return typeof storage?.getItem === 'function' && typeof storage?.setItem === 'function'
      ? storage
      : undefined;
  } catch {
    return undefined;
  }
}

export function loadTutorialProgress(
  storage: TutorialStorage | undefined = browserStorage(),
): TutorialProgress {
  if (!storage) return { ...DEFAULT_TUTORIAL_PROGRESS };

  try {
    const saved = JSON.parse(storage.getItem(TUTORIAL_STORAGE_KEY) ?? 'null') as {
      version?: unknown;
      progress?: Partial<TutorialProgress>;
    } | null;
    const progress = saved?.version === 1 ? saved.progress : undefined;
    if (
      !progress ||
      (Object.keys(DEFAULT_TUTORIAL_PROGRESS) as TutorialAction[]).some(
        (action) => typeof progress[action] !== 'boolean',
      )
    ) {
      return { ...DEFAULT_TUTORIAL_PROGRESS };
    }
    if (!Array.isArray(progress.usedPowers)) delete progress.usedPowers;
    return { ...DEFAULT_TUTORIAL_PROGRESS, ...progress };
  } catch {
    return { ...DEFAULT_TUTORIAL_PROGRESS };
  }
}

export function saveTutorialProgress(
  progress: TutorialProgress,
  storage: TutorialStorage | undefined = browserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify({ version: 1, progress }));
  } catch {
    // A blocked storage API should never block play.
  }
}
