import { FeaturePhoto } from './FeaturePhoto.jsx';
import ingredients from '../../assets/page2/stok-mobile.webp';
import ingredientsWide from '../../assets/page2/stok-desktop.webp';
import tasks from '../../assets/page2/produksi-mobile.webp';
import tasksWide from '../../assets/page2/produksi-desktop.webp';
import payments from '../../assets/page2/keuangan-mobile.webp';
import paymentsWide from '../../assets/page2/keuangan-desktop.webp';
import packing from '../../assets/page2/kemas-mobile.webp';
import packingWide from '../../assets/page2/kemas-desktop.webp';
import analytics from '../../assets/page2/analisis-mobile.webp';
import analyticsWide from '../../assets/page2/analisis-desktop.webp';

const stories = {
  ingredients: { mobile: ingredients, desktop: ingredientsWide, title: 'Persediaan siap pakai', detail: 'Pantau jumlah stok, bahan untuk pesanan, dan sisa bahan.' },
  tasks: { mobile: tasks, desktop: tasksWide, title: 'Alur dapur terarah', detail: 'Ikuti jadwal dan progres produksi.' },
  payments: { mobile: payments, desktop: paymentsWide, title: 'Catatan usaha rapi', detail: 'Pantau kas, tagihan, dan pembayaran.' },
  packing: { mobile: packing, desktop: packingWide, title: 'Siapkan setiap kotak', detail: 'Periksa jumlah dan variasi sebelum diserahkan.' },
  analytics: { mobile: analytics, desktop: analyticsWide, title: 'Pahami hasil usaha', detail: 'Tinjau perkembangan dan laba.' },
};

export function FeatureStory({ topic }) {
  const story = stories[topic];
  if (!story) return null;
  return <aside className="feature-story">
    <div><h2>{story.title}</h2><p>{story.detail}</p></div>
    <FeaturePhoto mobile={story.mobile} desktop={story.desktop} />
  </aside>;
}
