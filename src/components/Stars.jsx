import Icon from './Icon';

export function Stars({ value, size = 14, className = '' }) {
  const rounded = Math.round(value);
  return (
    <span className={'stars ' + className} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name={n <= rounded ? 'star' : 'starLine'} size={size} />
      ))}
    </span>
  );
}
