import { Link } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext.jsx';

const LOGO_DARK  = '/logo.svg';
const LOGO_LIGHT = '/logo-light.svg';
const MIN_HEIGHT = 48;

export default function BrandLogo({
  height = MIN_HEIGHT,
  variant = 'dark',
  to = '/',
  asLink = true,
  clampMin = true,
  linkClassName,
  className,
  style,
  onClick,
}) {
  const { settings } = useSettings();
  const apiLogoUrl = settings?.branding?.logo?.url ?? null;

  const isLight = variant === 'light' || variant === 'white';

  const src = apiLogoUrl ?? (isLight ? LOGO_LIGHT : LOGO_DARK);
  const needsFilter = Boolean(apiLogoUrl) && isLight;

  const raw = typeof height === 'number' && !Number.isNaN(height) ? height : MIN_HEIGHT;
  const h   = clampMin ? Math.max(raw, MIN_HEIGHT) : raw;

  const imgStyle = {
    display: 'block',
    height: h,
    minHeight: h,
    width: 'auto',
    maxWidth: '100%',
    objectFit: 'contain',
    flexShrink: 0,
    ...(needsFilter && { filter: 'brightness(0) invert(1)', opacity: 0.95 }),
    ...style,
  };

  const wrapStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    lineHeight: 0,
    flexShrink: 0,
  };

  const img = (
    <img
      src={src}
      alt={asLink ? '' : 'HerbStore'}
      height={h}
      width={h}
      draggable={false}
      aria-hidden={asLink ? true : undefined}
      className={className}
      style={imgStyle}
      loading="eager"
    />
  );

  if (!asLink) return <span style={wrapStyle}>{img}</span>;

  return (
    <Link
      to={to}
      onClick={onClick}
      className={linkClassName}
      style={{ ...wrapStyle, textDecoration: 'none', color: 'inherit' }}
      aria-label="HerbStore home"
    >
      {img}
    </Link>
  );
}
