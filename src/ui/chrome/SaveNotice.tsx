import { hasUnsavedProgress } from '@/campaign/tabStorage';
import { STRINGS } from '@/content/strings';

export function SaveNotice() {
  return hasUnsavedProgress() ? <p className="save-notice" role="status">{STRINGS.saveFailed}</p> : null;
}
