export function FeaturePhoto({ mobile, desktop }) {
  return (
    <picture className="feature-photo">
      <source media="(min-width: 1024px)" srcSet={desktop} />
      <img alt="" src={mobile} loading="lazy" />
    </picture>
  );
}
