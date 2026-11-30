export const ToiletIcon = ({ size = 32 }: { size?: number }) => (
  <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
    <path d="M9 6h12v12H9z" fill="var(--surface)" stroke="var(--on-pink)" strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M5 18h30c0 8-6 13-13 13h-4C11 31 5 26 5 18z" fill="var(--surface)" stroke="var(--on-pink)" strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M14 31l-2 5h16l-2-5" fill="var(--surface)" stroke="var(--on-pink)" strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
)

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
export const HomeIcon = () => (
  <svg viewBox="0 0 24 24" {...S}>
    <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  </svg>
)
export const ChartIcon = () => (
  <svg viewBox="0 0 24 24" {...S}>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>
)
export const CareIcon = () => (
  <svg viewBox="0 0 24 24" {...S}>
    <path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" />
    <path d="M12 9v6M9 12h6" />
  </svg>
)
export const MeIcon = () => (
  <svg viewBox="0 0 24 24" {...S}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
)
export const SoundIcon = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" {...S}>
    <path d="M4 9h4l5-4v14l-5-4H4z" />
    {on ? <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /> : <path d="M17 9l5 6M22 9l-5 6" />}
  </svg>
)
export const CheckIcon = () => (
  <svg viewBox="0 0 16 16" {...S} strokeWidth={3.5}>
    <path d="M3 8.5l3 3 7-7" />
  </svg>
)
export const HangerIcon = () => (
  <svg viewBox="0 0 24 24" {...S}>
    <path d="M12 7a2 2 0 1 1 2-2c0 1-2 1.5-2 3v1l9 7a1 1 0 0 1-.6 1.8H3.6A1 1 0 0 1 3 16l9-7" />
  </svg>
)
