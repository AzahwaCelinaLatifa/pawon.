import { Link } from 'react-router';
import { useSyncExternalStore } from 'react';
import { accountArt } from './AccountArt.js';
import { Heritage } from './Heritage.jsx';
import './accountFrame.css';

const wide = window.matchMedia('(min-width: 960px)');
const subscribe = notify => {
  wide.addEventListener('change',notify);
  return () => wide.removeEventListener('change',notify);
};

export function AccountFrame({ screen, title, description, children, back = true }) {
  const desktop = useSyncExternalStore(subscribe, () => wide.matches);
  const artwork = accountArt[screen];
  const layers = desktop ? artwork.desktop : artwork.mobile;
  return <main key={screen} className={'account-frame account-frame--'+screen}>
    <div aria-hidden="true" className="account-canvas">
      {layers.waves.map(wave => <img key={wave} alt="" src={wave} />)}
      <div className="account-pattern"><Heritage parts={layers.tiles} /></div>
    </div>
    {artwork.image && <picture className="account-scene"><source media="(min-width: 960px)" srcSet={artwork.wide} /><img alt="" src={artwork.image} /></picture>}
    <section className="account-sheet">
      {layers.watermark.length > 0 && <div className="account-watermark" aria-hidden="true"><Heritage parts={layers.watermark} /></div>}
      <Link className="brand" to="/" aria-label="Beranda PAWON">
        <img className="brand-mark" src={layers.mark} alt="" />
        <img className="brand-wordmark" src={layers.word} alt="" />
      </Link>
      <h1>{title}</h1>
      <p role={screen === 'sent' ? 'status' : undefined}>{description}</p>
      {children}
      {back && <Link className="action account-return" to="/masuk">Kembali ke halaman masuk</Link>}
    </section>
  </main>;
}
