import { assetPath } from '@/assets/resolve';
import { STRINGS } from '@/content/strings';
import { intent, type ChromeSnapshot } from './bus';
import { useDialogFocus } from './dialog';

function LoadFailure() {
  const leave = () => intent.emit({ type: 'quit-title' });
  const ref = useDialogFocus(leave);
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={STRINGS.loadFailed}>
      <p role="alert">{STRINGS.loadFailed}</p>
      <div className="character-actions">
        <button className="btn-primary" onClick={() => intent.emit({ type: 'retry-load' })}>
          {STRINGS.retryLoad}
        </button>
        <button className="btn-secondary" data-gamepad-back="true" onClick={leave}>{STRINGS.quitToTitle}</button>
      </div>
    </div>
  );
}

export function StageLoading({ kid, stage, progress, failed }: NonNullable<ChromeSnapshot['loading']>) {
  return (
    <section className="chrome character-chrome stage-loading" data-testid="stage-loading">
      <img className="title-backdrop" src={assetPath('title-splash')} alt="" />
      <div className="title-panel">
        <h1 className="chrome-title">{kid}</h1>
        <p>{stage}</p>
        {failed ? (
          <LoadFailure />
        ) : (
          <>
            <p role="status">{STRINGS.loading}</p>
            <progress aria-label={stage} value={progress} max={1} />
          </>
        )}
      </div>
    </section>
  );
}
