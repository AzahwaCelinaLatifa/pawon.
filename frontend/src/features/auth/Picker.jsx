import { Link } from 'react-router';
import { BrandLink } from '../../components/ui/PublicControls.jsx';
import { RoleAvatar } from '../../components/ui/RoleAvatar.jsx';
import demoKitchen from '../../assets/page2/demo-ruang.webp';
import kitchen from '../../assets/page2/pilih-ruang.webp';
import backIcon from '../../assets/arrow-back.svg';
import './picker.css';

export function Picker({ children, description, demo = false }) {
  return <main className={demo ? "picker picker-demo" : "picker"}>
    <div className="picker-art"><img src={demo ? demoKitchen : kitchen} alt="" /></div>
    <section className="picker-body">
  <BrandLink />
  <div className="picker-header">
    <Link className="picker-back" aria-label="Kembali" to="/masuk">
      <img src={backIcon} alt="" />
    </Link>
    <h1>{demo ? 'Coba peran di PAWON' : 'Pilih ruang usahamu.'}</h1>
  </div>
  <p>{description}</p>
  {children}
</section>
  </main>;
}

export function BusinessRow({name, role, business, onClick, disabled}) {
  return <button type="button" className="picker-row" onClick={onClick} disabled={disabled}>
    <RoleAvatar role={role} size={44} />
    <span><strong>{name + ' · ' + role}</strong><small>{business}</small></span>
    <b aria-hidden="true">›</b>
  </button>;
}
