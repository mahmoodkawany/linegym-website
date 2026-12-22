type P = { className?: string };
const S = ({ d, className = "size-5" }: P & { d: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden>
    <path d={d} />
  </svg>
);
const F = ({ d, className = "size-5" }: P & { d: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d={d} />
  </svg>
);
export const Menu = (p: P) => <S {...p} d="M3 7h18M3 12h18M3 17h18" />;
export const Close = (p: P) => <S {...p} d="M5 5l14 14M19 5L5 19" />;
export const Search = (p: P) => <S {...p} d="M11 4a7 7 0 100 14 7 7 0 000-14zM16.5 16.5L21 21" />;
export const Phone = (p: P) => <S {...p} d="M5 3h4l2 5-2.5 1.5a12 12 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />;
export const Pin = (p: P) => <S {...p} d="M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.800 12 21 12 21zM12 7.500a2.300 2.300 0 100 4.600 2.300 2.300 0 000-4.600z" />;
export const Clock = (p: P) => <S {...p} d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2" />;
export const WhatsApp = (p: P) => (
  <F
    {...p}
    d="M12 2a10 10 0 00-8.600 15.100L2 22l5-1.300A10 10 0 1012 2zm0 18.200c-1.500 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1112 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.100-.2.300-.6.800-.8 1-.1.200-.3.200-.5.100a6.700 6.700 0 01-3.300-2.900c-.3-.4.300-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.100-.7.300-.2.300-.9.900-.9 2.100s.9 2.500 1 2.600c.1.200 1.800 2.700 4.300 3.800 1.600.7 2.200.7 3 .6.500-.1 1.500-.6 1.700-1.200.2-.6.200-1.100.1-1.200 0-.2-.2-.2-.4-.3z"
  />
);
export const Instagram = (p: P) => <S {...p} d="M4 4h16v16H4zM12 8a4 4 0 100 8 4 4 0 000-8zM17 7h.01" />;
export const Facebook = (p: P) => <F {...p} d="M14 22v-8h3l.5-3.500H14V8.300c0-1 .3-1.700 1.800-1.700h1.800V3.500c-.3 0-1.400-.1-2.700-.1-2.700 0-4.500 1.600-4.500 4.600v2.500H7.500V14h2.900v8H14z" />;
export const TikTok = (p: P) => <F {...p} d="M16.500 2h-3.400v13.600a2.900 2.900 0 11-2.900-2.900c.3 0 .6 0 .9.100V9.300a6.300 6.300 0 105.400 6.300V8.700a7.600 7.600 0 004.500 1.500V6.800a4.500 4.500 0 01-4.500-4.800z" />;
