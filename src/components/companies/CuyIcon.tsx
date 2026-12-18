interface CuyIconProps {
  className?: string;
}

export function CuyIcon({ className = 'h-5 w-5' }: CuyIconProps) {
  return (
    <svg className={className} viewBox="0 0 36 32" fill="none" aria-hidden="true">
      <path d="M4 20.5c0-6 4.8-10.6 11.3-10.6h5.1c2.2 0 4.1 1 5.4 2.6 1.1-2.7 3.8-4.2 6.2-3.4 2.5.8 3.8 3.5 2.9 6-.4 1.1-1.1 1.9-2.1 2.5.3 4.8-2.5 8-7.6 8H11c-4.2 0-7-2-7-5.1Z" fill="#A7653C" />
      <path d="M7.2 18.9c.8-3.5 4.1-6.3 8.8-6.3h4.1c2.5 0 4.3 1.4 4.5 3.4.3 3.2-3.4 6.3-7.7 6.3h-5.3c-2.8 0-4.7-1.3-4.4-3.4Z" fill="#F0D7B8" />
      <path d="M25.1 10.9c-.4-2.4.7-4.4 2.4-4.7 1.8-.3 3.3 1.3 3.6 3.8l-2.6 2.3-3.4-1.4Z" fill="#C98559" />
      <path d="M27.2 9.9c-.1-1 .3-1.8.9-1.9.7-.1 1.2.6 1.3 1.6l-1 .9-1.2-.6Z" fill="#E9B99A" />
      <ellipse cx="31.1" cy="15" rx=".9" ry="1.1" fill="#292522" />
      <ellipse cx="34" cy="16.7" rx="1.1" ry=".8" fill="#75432D" />
      <path d="m33.4 17.3 2.2.8m-2.6-.1 2.3 1.5m-6.4 3.1-.4 3m-10.4-.1-.4 2.1m-5.6-2.1-.3 2.1" stroke="#75432D" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
