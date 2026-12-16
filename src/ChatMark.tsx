import { useId } from "react";

export default function ChatMark({ className = "" }: { className?: string }) {
  const silver = `chat-robot-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg className={`chat-robot-icon ${className}`} viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={silver} x1="16" y1="20" x2="48" y2="53" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f3f3f3" />
          <stop offset="0.42" stopColor="#c8c8c8" />
          <stop offset="1" stopColor="#858585" />
        </linearGradient>
      </defs>
      <path d="M32 13V20" stroke="#d7d7d7" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="32" cy="10.5" r="3" fill={`url(#${silver})`} stroke="#ededed" strokeWidth="0.8" />
      <rect x="7.5" y="30" width="5" height="13" rx="2.5" fill={`url(#${silver})`} />
      <rect x="51.5" y="30" width="5" height="13" rx="2.5" fill={`url(#${silver})`} />
      <rect x="13" y="20" width="38" height="33" rx="11" fill={`url(#${silver})`} stroke="#ededed" strokeOpacity="0.7" />
      <path d="M23 23H41" stroke="#ffffff" strokeOpacity="0.65" strokeLinecap="round" />
      <rect x="18.5" y="28" width="27" height="13" rx="5.5" fill="#242426" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="0.8" />
      <rect className="chat-robot-eye" x="24" y="32" width="4" height="5" rx="2" fill="#f2f2ee" />
      <rect className="chat-robot-eye" x="36" y="32" width="4" height="5" rx="2" fill="#f2f2ee" />
      <path d="M28 46Q32 49 36 46" stroke="#464648" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
