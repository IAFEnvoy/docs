import React, {useRef} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

export default function NpcStudio({openLabel, fullLabel}) {
  const frame = useRef(null);
  const src = useBaseUrl('/tools/npco-studio/index.html');
  return (
    <section aria-label="NPC Studio">
      <p>
        <button className="button button--primary" type="button"
          onClick={() => frame.current.requestFullscreen?.()}>
          {fullLabel}
        </button>{' '}
        <a className="button button--secondary" href={src} target="_blank" rel="noopener">
          {openLabel} ↗
        </a>
      </p>
      <div style={{overflowX: 'auto', marginBottom: '1.5rem'}}>
        <iframe ref={frame} title="NPC Studio" src={src} allowFullScreen
          style={{display: 'block', border: 0, width: '100%', minWidth: 960, height: 'max(660px, 78vh)'}} />
      </div>
    </section>
  );
}
