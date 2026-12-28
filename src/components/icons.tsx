// 原创的 Lucide 式描边图标（1.5–2px 圆头），仅供库内组件使用
import type { CSSProperties } from "react";

interface P { size?: number; style?: CSSProperties; className?: string }
const base = (size = 16) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const, "aria-hidden": true,
});

export const IconChevronDown = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="m6 9 6 6 6-6" /></svg>
);
export const IconChevronLeft = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="m15 18-6-6 6-6" /></svg>
);
export const IconChevronRight = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="m9 18 6-6-6-6" /></svg>
);
export const IconCopy = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
);
export const IconCheck = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="M20 6 9 17l-5-5" /></svg>
);
export const IconX = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="M18 6 6 18M6 6l12 12" /></svg>
);
export const IconFile = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /></svg>
);
export const IconTerminal = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="m4 17 6-6-6-6M12 19h8" /></svg>
);
export const IconPencil = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>
);
export const IconSearch = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
);
export const IconWrench = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7Z" /></svg>
);
export const IconRefresh = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6" /></svg>
);
export const IconThumbUp = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="M7 10v12M15 5.9 14 10h5.5a2 2 0 0 1 2 2.4l-1.2 7A2 2 0 0 1 18.3 21H7V10l4.6-7.4A2 2 0 0 1 15 5.9Z" /></svg>
);
export const IconThumbDown = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="M17 14V2M9 18.1 10 14H4.5a2 2 0 0 1-2-2.4l1.2-7A2 2 0 0 1 5.7 3H17v11l-4.6 7.4A2 2 0 0 1 9 18.1Z" /></svg>
);
export const IconShare = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="M12 3v13M7 8l5-5 5 5M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" /></svg>
);
export const IconArrowUpRight = ({ size, style, className }: P) => (
  <svg {...base(size)} style={style} className={className}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const IconAlert = ({ size = 16, style, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={style} className={className} aria-hidden>
    <path d="M12 3.5 22 20.5H2Z" fill="#f59e0b" />
    <rect x="11.1" y="10" width="1.8" height="5.4" rx=".9" fill="#fff" />
    <circle cx="12" cy="18" r="1.05" fill="#fff" />
  </svg>
);
export const IconCheckCircle = ({ size = 16, style, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={style} className={className} aria-hidden>
    <circle cx="12" cy="12" r="10" fill="#2f7cf6" />
    <path d="m8 12.5 2.6 2.6L16 9.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const IconXCircle = ({ size = 16, style, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={style} className={className} aria-hidden>
    <circle cx="12" cy="12" r="10" fill="#dc2626" />
    <path d="m9 9 6 6M15 9l-6 6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
export const IconArcSpinner = ({ size = 16, style, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={style} className={className} aria-hidden>
    <circle cx="12" cy="12" r="9" fill="none" stroke="var(--mui-blue-soft, #dbeafe)" strokeWidth="2.6" />
    <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="var(--mui-blue, #2f7cf6)" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);
