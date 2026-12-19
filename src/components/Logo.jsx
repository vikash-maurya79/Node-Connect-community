export default function Logo({ variant = 'dark', size = 'md', className = '' }) {
  const isLightText = variant === 'light';
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 38 : 32;
  const textClass =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="10"
          fill={isLightText ? '#2b6ad0' : '#061e47'}
        />
        <path
          d="M11 23L18 11L25 23M11 23H25"
          stroke="#68a4f1"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="11" r="3.1" fill="#FFFFFF" />
        <circle cx="11" cy="23" r="3.1" fill="#68a4f1" />
        <circle cx="25" cy="23" r="3.1" fill="#FFFFFF" />
      </svg>
      <span
        className={`font-bold tracking-tight leading-none ${textClass} ${
          isLightText ? 'text-white' : 'text-[#061e47]'
        }`}
      >
        Node<span className={isLightText ? 'text-[#68a4f1]' : 'text-[#2b6ad0]'}>-</span>Connect
      </span>
    </span>
  );
}
