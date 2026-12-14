import cogworksIcon from "../../assets/cogworks-icon.png";

export function CogWorksBrandEmblem({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <img
      src={cogworksIcon}
      alt="CogWorks"
      className={`shrink-0 rounded-2xl object-contain drop-shadow-[0_4px_14px_rgba(245,158,11,0.28)] ${className}`}
    />
  );
}

export function LoreWingEmblem({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cogworks-lore-grad" x1="2" y1="3" x2="22" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#2dd4bf" />
        </linearGradient>
      </defs>
      {/* Open geometric lens / pages */}
      <path
        d="M12 9.2C9.5 7.7 6.2 7.4 3.5 8.4V19.6C6.2 18.6 9.5 18.9 12 20.4C14.5 18.9 17.8 18.6 20.5 19.6V8.4C17.8 7.4 14.5 7.7 12 9.2Z"
        stroke="url(#cogworks-lore-grad)"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="#10b981"
        fillOpacity="0.12"
      />
      <path d="M12 9.2V20.4" stroke="url(#cogworks-lore-grad)" strokeWidth="1.6" strokeLinecap="round" />
      {/* Centered curiosity spark above spine */}
      <path d="M12 2L12.9 4.1L15 5L12.9 5.9L12 8L11.1 5.9L9 5L11.1 4.1L12 2Z" fill="#6ee7b7" />
    </svg>
  );
}

export function ForgeWingEmblem({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cogworks-forge-grad" x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z"
        stroke="url(#cogworks-forge-grad)"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="#a855f7"
        fillOpacity="0.14"
      />
      <path
        d="M13.2 6.5L8.2 12.6H12L10.8 17.5L15.8 11.4H12L13.2 6.5Z"
        fill="url(#cogworks-forge-grad)"
      />
    </svg>
  );
}

export const WieldWingEmblem = ForgeWingEmblem;

export function PressWingEmblem({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cogworks-press-grad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>
      <rect
        x="3.5"
        y="4.5"
        width="17"
        height="15"
        rx="2.5"
        stroke="url(#cogworks-press-grad)"
        strokeWidth="1.8"
        fill="#f43f5e"
        fillOpacity="0.14"
      />
      <path d="M7 8.5H17M7 12H13M7 15.5H12" stroke="url(#cogworks-press-grad)" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M16.5 11.5L18.5 13.5L15 17H13.5V15.5L16.5 11.5Z" fill="#fda4af" />
    </svg>
  );
}

export function MissionsWingEmblem({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cogworks-missions-grad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="8.5" stroke="url(#cogworks-missions-grad)" strokeWidth="1.8" fill="#f59e0b" fillOpacity="0.12" />
      <circle cx="12" cy="12" r="4.5" stroke="url(#cogworks-missions-grad)" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="1.6" fill="#22d3ee" />
    </svg>
  );
}
