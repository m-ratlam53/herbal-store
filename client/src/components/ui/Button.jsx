export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...rest
}) {
  const cls =
    variant === 'outline'
      ? 'btn btn-outline'
      : variant === 'ghost'
        ? 'btn'
        : 'btn btn-primary';
  return (
    <button type={type} className={`${cls} ${className}`.trim()} {...rest}>
      {children}
    </button>
  );
}
