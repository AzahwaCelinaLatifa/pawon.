import { Link } from 'react-router';
import mark from '../../assets/imgSimbolP.svg';
import wordmark from '../../assets/imgTulisanPawon.svg';

export function BrandLink({ artwork, to = '/' }) {
  return (
    <Link className="brand" to={to} aria-label="Beranda PAWON">
      <img className="brand-mark" src={artwork?.mark ?? mark} alt="" />
      <img className="brand-wordmark" src={artwork?.word ?? wordmark} alt="" />
    </Link>
  );
}

export function ActionLink({ children, to, variant = 'primary', ...props }) {
  return <Link className={'action action--' + variant} to={to} {...props}>{children}</Link>;
}
