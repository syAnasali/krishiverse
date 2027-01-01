"use client";

import type { CropSlug } from "@/lib/schemas";

/** Botanical illustrations where each crop carries its own distinct natural motion. */
export function CropArt({
  slug,
  className = "h-16 w-16",
  rounded = "rounded-[6px]",
}: {
  slug: CropSlug;
  className?: string;
  rounded?: string;
}) {
  if (slug === "wheat") {
    return (
      <svg
        viewBox="0 0 120 96"
        className={`shrink-0 overflow-hidden ${rounded} ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bg-wheat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5e6c4" />
            <stop offset="100%" stopColor="#e6c88a" />
          </linearGradient>
        </defs>
        <rect width="120" height="96" fill="url(#bg-wheat)" />
        <circle cx="92" cy="24" r="14" fill="#fff3d2" opacity="0.78" />
        <path d="M0 78 Q30 70 60 76 T120 72 L120 96 L0 96 Z" fill="#8b6938" opacity="0.35" />
        <path d="M0 84 Q40 78 80 84 T120 80 L120 96 L0 96 Z" fill="#6b4e27" opacity="0.45" />

        {/* Left stalk | wave phase 1 */}
        <g className="animate-stalk-1">
          <path d="M40 94 Q42 62 46 28" stroke="#996d24" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {[34, 43, 52].map((y) => (
            <g key={`l-${y}`}>
              <ellipse cx="41" cy={y} rx="3.8" ry="2.2" transform={`rotate(-35 41 ${y})`} fill="#c98e2d" />
              <ellipse cx="49" cy={y + 1} rx="3.8" ry="2.2" transform={`rotate(26 49 ${y + 1})`} fill="#dba443" />
            </g>
          ))}
        </g>

        {/* Center stalk | wave phase 2 */}
        <g className="animate-stalk-2">
          <path d="M60 94 Q60 56 60 18" stroke="#8a601d" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          {[22, 31, 40, 49].map((y) => (
            <g key={`c-${y}`}>
              <ellipse cx="55" cy={y} rx="4.5" ry="2.6" transform={`rotate(-32 55 ${y})`} fill="#d59a36" />
              <ellipse cx="65" cy={y + 2} rx="4.5" ry="2.6" transform={`rotate(32 65 ${y + 2})`} fill="#c38725" />
            </g>
          ))}
          <ellipse cx="60" cy="14" rx="2.6" ry="5" fill="#e0ab49" />
          <path d="M58 14 L52 4 M60 12 L60 2 M62 14 L67 4" stroke="#b57d24" strokeWidth="1" strokeLinecap="round" />
        </g>

        {/* Right stalk | wave phase 3 */}
        <g className="animate-stalk-3">
          <path d="M80 94 Q77 62 74 30" stroke="#996d24" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {[36, 45, 54].map((y) => (
            <g key={`r-${y}`}>
              <ellipse cx="70" cy={y} rx="3.8" ry="2.2" transform={`rotate(-26 70 ${y})`} fill="#dba443" />
              <ellipse cx="78" cy={y + 1} rx="3.8" ry="2.2" transform={`rotate(34 78 ${y + 1})`} fill="#c28524" />
            </g>
          ))}
        </g>
      </svg>
    );
  }

  if (slug === "rice") {
    return (
      <svg
        viewBox="0 0 120 96"
        className={`shrink-0 overflow-hidden ${rounded} ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bg-rice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9ebe0" />
            <stop offset="55%" stopColor="#b5d6c0" />
            <stop offset="100%" stopColor="#6ea082" />
          </linearGradient>
        </defs>
        <rect width="120" height="96" fill="url(#bg-rice)" />
        <circle cx="28" cy="22" r="12" fill="#fbf6e4" opacity="0.82" />
        <path d="M0 64 Q40 58 80 65 T120 62 L120 96 L0 96 Z" fill="#4f8567" />
        <path d="M0 74 Q35 70 70 76 T120 72 L120 96 L0 96 Z" fill="#35664b" />
        {/* Shimmering terraced paddy water ripples */}
        <path d="M12 72 H46" stroke="#dff3e6" strokeWidth="1.4" strokeLinecap="round" className="animate-ripple" />
        <path d="M58 80 H102" stroke="#c8e8d5" strokeWidth="1.4" strokeLinecap="round" className="animate-ripple-delay" />
        <path d="M22 87 H68" stroke="#d5efe0" strokeWidth="1.2" strokeLinecap="round" className="animate-ripple" />

        <g className="animate-stalk-1">
          <path d="M46 86 Q44 50 32 30" stroke="#244f36" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M32 30 Q22 32 18 46" stroke="#d9b252" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeDasharray="4 2" />
          <path d="M48 76 Q32 58 20 56" stroke="#2d6343" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </g>
        <g className="animate-stalk-2">
          <path d="M60 88 Q62 46 78 24" stroke="#244f36" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M78 24 Q90 28 96 44" stroke="#e2be62" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray="4 2" />
          <path d="M62 72 Q78 54 90 56" stroke="#244f36" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </g>
        <g className="animate-stalk-3">
          <path d="M74 88 Q74 52 94 34" stroke="#1d402c" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M94 34 Q104 40 106 54" stroke="#cf9f3c" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeDasharray="4 2" />
        </g>
      </svg>
    );
  }

  if (slug === "cotton") {
    return (
      <svg
        viewBox="0 0 120 96"
        className={`shrink-0 overflow-hidden ${rounded} ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bg-cotton" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#efe8dc" />
            <stop offset="100%" stopColor="#d7cab8" />
          </linearGradient>
        </defs>
        <rect width="120" height="96" fill="url(#bg-cotton)" />
        <path d="M0 78 Q35 72 70 78 T120 75 L120 96 L0 96 Z" fill="#3a332d" />
        <g>
          <path d="M60 90 L60 32" stroke="#4d3d2f" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M60 66 L36 48" stroke="#4d3d2f" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M60 56 L86 42" stroke="#4d3d2f" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="42" cy="64" rx="11" ry="6" transform="rotate(-24 42 64)" fill="#3b6948" />
          <ellipse cx="80" cy="60" rx="11" ry="6" transform="rotate(24 80 60)" fill="#2f573b" />
          {/* Soft breathing cotton bolls */}
          <g transform="translate(34,44)">
            <g className="animate-boll-breathe" style={{ animationDelay: "0.2s" }}>
              <path d="M-8 6 L0 12 L8 6 Z" fill="#594737" />
              <circle cx="-5" cy="1" r="7" fill="#fbf9f3" />
              <circle cx="5" cy="1" r="7" fill="#f3efe5" />
              <circle cx="0" cy="-4" r="7.5" fill="#fffdf9" />
            </g>
          </g>
          <g transform="translate(60,26)">
            <g className="animate-boll-breathe">
              <path d="M-10 7 L0 14 L10 7 Z" fill="#4f3e2e" />
              <circle cx="-6" cy="2" r="8" fill="#fbf9f3" />
              <circle cx="6" cy="2" r="8" fill="#f2ede2" />
              <circle cx="0" cy="-4" r="9" fill="#ffffff" />
            </g>
          </g>
          <g transform="translate(86,40)">
            <g className="animate-boll-breathe" style={{ animationDelay: "0.8s" }}>
              <path d="M-8 6 L0 12 L8 6 Z" fill="#594737" />
              <circle cx="-5" cy="2" r="6.8" fill="#fbf9f3" />
              <circle cx="5" cy="2" r="6.8" fill="#efe9dc" />
              <circle cx="0" cy="-3" r="7.2" fill="#fffdf9" />
            </g>
          </g>
        </g>
      </svg>
    );
  }

  if (slug === "chickpea") {
    return (
      <svg
        viewBox="0 0 120 96"
        className={`shrink-0 overflow-hidden ${rounded} ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bg-chana" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8eddf" />
            <stop offset="100%" stopColor="#cbd6bc" />
          </linearGradient>
        </defs>
        <rect width="120" height="96" fill="url(#bg-chana)" />
        <path d="M0 78 Q45 72 90 79 T120 75 L120 96 L0 96 Z" fill="#6d5843" opacity="0.55" />
        <g className="animate-stalk-2">
          <path d="M60 90 Q58 58 60 22" stroke="#3c6b43" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          {[32, 46, 60].map((y) => (
            <g key={y}>
              <ellipse cx="52" cy={y} rx="6" ry="3.2" transform={`rotate(-25 52 ${y})`} fill="#4c7f52" />
              <ellipse cx="68" cy={y + 2} rx="6" ry="3.2" transform={`rotate(25 68 ${y + 2})`} fill="#3b6b43" />
            </g>
          ))}
        </g>
        <g className="animate-stalk-1">
          <path d="M59 68 Q42 54 28 42" stroke="#3c6b43" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <ellipse cx="36" cy="52" rx="8.5" ry="5.5" transform="rotate(24 36 52)" fill="#78a65a" stroke="#3f6932" strokeWidth="1.2" />
          <ellipse cx="48" cy="30" rx="7.5" ry="4.8" transform="rotate(-18 48 30)" fill="#94c073" stroke="#3f6932" strokeWidth="1.2" />
        </g>
        <g className="animate-stalk-3">
          <path d="M61 62 Q78 50 92 38" stroke="#3c6b43" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <ellipse cx="82" cy="48" rx="9" ry="5.8" transform="rotate(-20 82 48)" fill="#84b364" stroke="#3f6932" strokeWidth="1.2" />
          <ellipse cx="76" cy="30" rx="7" ry="4.5" transform="rotate(18 76 30)" fill="#78a65a" stroke="#3f6932" strokeWidth="1.2" />
        </g>
      </svg>
    );
  }

  // Tomato with living morning dewdrop glint
  return (
    <svg
      viewBox="0 0 120 96"
      className={`shrink-0 overflow-hidden ${rounded} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bg-tomato" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#efe7db" />
          <stop offset="100%" stopColor="#dfd2c0" />
        </linearGradient>
      </defs>
      <rect width="120" height="96" fill="url(#bg-tomato)" />
      <rect x="57" y="10" width="6" height="86" fill="#7c5d3f" opacity="0.5" rx="2" />
      <g className="animate-stalk-1">
        <path d="M60 90 Q46 56 58 18" stroke="#2f613c" strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="38" cy="34" rx="14" ry="7" transform="rotate(-22 38 34)" fill="#31663f" />
        <ellipse cx="82" cy="32" rx="14" ry="7" transform="rotate(20 82 32)" fill="#265232" />
        <ellipse cx="36" cy="64" rx="13" ry="6.5" transform="rotate(14 36 64)" fill="#3a7549" />
        <g transform="translate(52,58)">
          <circle r="15.5" fill="#bf392b" />
          <circle cx="-5" cy="-5" r="4.5" fill="#f08f82" className="animate-dew-glint" />
          <path d="M-5 -14 L0 -9 L5 -14 M0 -16 L0 -9" stroke="#265232" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        <g transform="translate(79,52)">
          <circle r="12" fill="#d14b36" />
          <circle cx="-3.5" cy="-4" r="3.2" fill="#f7a999" className="animate-dew-glint" style={{ animationDelay: "1.3s" }} />
          <path d="M-4 -11 L0 -7 L4 -11" stroke="#265232" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
        <g transform="translate(65,32)">
          <circle r="9.5" fill="#df7a46" />
          <circle cx="-2.5" cy="-3" r="2.4" fill="#ffe0c9" className="animate-dew-glint" style={{ animationDelay: "2.2s" }} />
        </g>
      </g>
    </svg>
  );
}
