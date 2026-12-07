import type { ReactNode } from "react";

const paths = {
  online: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  shield: (
    <>
      <path d="m12 2 8 3v6c0 5-3.3 8.6-8 11-4.7-2.4-8-6-8-11V5z" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 8.5h-4.5a1.75 1.75 0 0 0 0 3.5h3a1.75 1.75 0 0 1 0 3.5H9M12 7v10" />
    </>
  ),
  card: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="3" />
      <path d="M2 10h20M6 15h3" />
    </>
  ),
  undo: <path d="m8 3-5 5 5 5M4 8h10a6 6 0 0 1 0 12h-4" />,
  chat: <path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5Z" />,
  mail: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <path d="m3 6 9 7 9-7" />
    </>
  ),
  phone: (
    <path d="m5 3 4-1 2 5-2.5 2c1.4 2.9 3.5 5 6.5 6.5l2-2.5 5 2-1 4c-.3 1.5-1.7 2.6-3.3 2.2C10 19.5 4.5 14 2.8 6.3 2.4 4.7 3.5 3.3 5 3Z" />
  ),
} satisfies Record<string, ReactNode>;

export function SellerIcon({ name, size = 16 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
