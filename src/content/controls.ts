import type { ActionBindings } from '@/input/actions';
import type { CrewPower } from '@/campaign/session';
import type { TutorialAction, TutorialDevice } from '@/ui/tutorial';

export function crewPowerTip(power: CrewPower, device: TutorialDevice, keys: ActionBindings): string {
  if (power === 'leafGuard') return 'Blocks one hit automatically';
  const swing = power === 'carrotReach';
  const control = device === 'keyboard' ? keyName(swing ? keys.attack : keys.power)
    : device === 'gamepad' ? (swing ? 'B button' : 'X button')
    : (swing ? 'Tap sword' : 'Tap star');
  switch (power) {
    case 'berryRush': return `Dash • ${control}`;
    case 'carrotReach': return `Swing farther • ${control}`;
    case 'blueBounce': return `Bounce in midair • ${control}`;
    case 'peelToss': return `Throw a peel • ${control}`;
  }
}

export function keyName(code: string): string {
  return code === 'Escape' ? 'ESC' : code.replace(/^Key/, '').toUpperCase();
}

export function keyboardTip(action: TutorialAction, keys: ActionBindings): string {
  switch (action) {
    case 'move': {
      const move = `${keyName(keys.moveLeft)}/${keyName(keys.moveRight)}`;
      const arrowsFree = !Object.values(keys).some((code) => code === 'ArrowLeft' || code === 'ArrowRight');
      return `MOVE • ${move === 'A/D' && arrowsFree ? 'A/D OR ARROWS' : move}`;
    }
    case 'jump': return `JUMP • ${keyName(keys.jump)}`;
    case 'attack': return `SWING • ${keyName(keys.attack)}`;
    case 'power': return `CREW POWER • ${keyName(keys.power)}`;
    case 'pause': return `FIELD BREAK • ${keyName(keys.pause)}`;
  }
}
