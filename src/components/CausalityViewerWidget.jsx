import React, {useRef, useState} from 'react';
import Translate, {translate} from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './system-card-editor.module.css';

export default function CausalityViewerWidget() {
  const root = useRef(null);
  const [error, setError] = useState('');
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const path = useBaseUrl('/tools/causality-viewer/index.html');
  const url = `${path}?lang=${currentLocale === 'zh' ? 'zh-CN' : 'en'}`;

  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.current.requestFullscreen();
      setError('');
    } catch {
      setError(translate({
        id: 'causalityViewer.fullscreenFailed',
        message: 'Your browser did not allow full screen. Open the viewer in a new tab instead.',
      }));
    }
  }

  return (
    <div className={styles.widget} ref={root}>
      <div className={styles.toolbar}>
        <span><Translate id="causalityViewer.title">Causality event graph</Translate></span>
        <button type="button" onClick={fullscreen}>
          <Translate id="causalityViewer.toggleFullscreen">Toggle full screen</Translate>
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer">
          <Translate id="causalityViewer.open">Open viewer in a new tab ↗</Translate>
        </a>
      </div>
      {error && <p role="status" className={styles.error}>{error}</p>}
      <iframe
        className={styles.frame}
        src={url}
        title={translate({id: 'causalityViewer.frameTitle', message: 'Causality event graph viewer'})}
        loading="lazy"
        sandbox="allow-scripts"
      />
    </div>
  );
}
