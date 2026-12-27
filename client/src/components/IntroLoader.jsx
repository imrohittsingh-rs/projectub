import { useCallback, useEffect, useRef, useState } from "react";
import { motion as Motion } from "motion/react";

const SESSION_KEY = "projectub_intro_seen";
const EASE_FLIGHT = [0.22, 1, 0.36, 1];

const shouldShowIntro = () => {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    return false;
  }
  try {
    return window.sessionStorage.getItem(SESSION_KEY) !== "1";
  } catch {
    return true;
  }
};

const markIntroSeen = () => {
  try {
    window.sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // Ignore storage access errors in restricted contexts
  }
};

const IntroLoader = () => {
  const [visible, setVisible] = useState(() => shouldShowIntro());
  const [phase, setPhase] = useState("build"); // "build" -> "dock"
  const [flightTarget, setFlightTarget] = useState({ x: 0, y: 0, scale: 0.22 });
  const logoRef = useRef(null);
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    markIntroSeen();
    document.documentElement.removeAttribute("data-intro-playing");
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;

    document.documentElement.setAttribute("data-intro-playing", "true");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // At 1.32s, measure exact position & size of the navbar logo and fly there
    const dockTimer = window.setTimeout(() => {
      const sourceEl = logoRef.current;
      const targetEl = document.getElementById("navbar-brand-logo");

      if (sourceEl && targetEl) {
        const srcRect = sourceEl.getBoundingClientRect();
        const dstRect = targetEl.getBoundingClientRect();
        const srcCx = srcRect.left + srcRect.width / 2;
        const srcCy = srcRect.top + srcRect.height / 2;
        const dstCx = dstRect.left + dstRect.width / 2;
        const dstCy = dstRect.top + dstRect.height / 2;

        setFlightTarget({
          x: dstCx - srcCx,
          y: dstCy - srcCy,
          scale: dstRect.width / Math.max(srcRect.width, 1),
        });
      }
      setPhase("dock");
    }, 1320);

    // Finish cleanly once the dock animation completes
    const endTimer = window.setTimeout(finish, 2060);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") finish();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.removeAttribute("data-intro-playing");
      window.clearTimeout(dockTimer);
      window.clearTimeout(endTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible, finish]);

  if (!visible) return null;

  const isDocking = phase === "dock";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Projectub loading animation"
      onClick={finish}
      className="fixed inset-0 z-[100] flex items-center justify-center"
    >
      {/* Matching #fafafa backdrop that fades out as the logo flies to the navbar */}
      <Motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: isDocking ? 0 : 1 }}
        transition={{ duration: 0.56, ease: EASE_FLIGHT }}
        className="pointer-events-none absolute inset-0 bg-[#fafafa]"
      />

      {/* Exact vector Projectub folder logo that builds in place, then docks into Navbar */}
      <Motion.div
        ref={logoRef}
        initial={{ x: 0, y: 0, scale: 1 }}
        animate={
          isDocking
            ? { x: flightTarget.x, y: flightTarget.y, scale: flightTarget.scale }
            : { x: 0, y: 0, scale: 1 }
        }
        transition={{ duration: 0.68, ease: EASE_FLIGHT }}
        style={{ transformOrigin: "center center" }}
        className="relative z-10 h-36 w-36 will-change-transform sm:h-44 sm:w-44"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="112 110 800 800"
          fill="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="intro-folder-clip">
              <path d="M160 272 A78 78 0 0 1 238 194 H414 C468 194 476 282 532 282 H786 A78 78 0 0 1 864 360 V722 A104 104 0 0 1 760 826 H264 A104 104 0 0 1 160 722 Z" />
            </clipPath>
          </defs>

          {/* 1. Back sand folder plate */}
          <Motion.path
            fill="#F7E7B8"
            d="M160 272 A78 78 0 0 1 238 194 H414 C468 194 476 282 532 282 H786 A78 78 0 0 1 864 360 V722 A104 104 0 0 1 760 826 H264 A104 104 0 0 1 160 722 Z"
            initial={{ opacity: 0, y: 52, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.42, ease: EASE_FLIGHT }}
            style={{ transformOrigin: "512px 510px" }}
          />

          {/* Clipped inner blue sheet + dark front pocket */}
          <g clipPath="url(#intro-folder-clip)">
            {/* 2. Blue document sheet drops into folder */}
            <Motion.rect
              fill="#0070F3"
              x="202"
              y="352"
              width="620"
              height="408"
              rx="64"
              initial={{ opacity: 0, y: -230, rotate: -10 }}
              animate={{ opacity: 1, y: 0, rotate: -4 }}
              transition={{
                delay: 0.24,
                duration: 0.56,
                type: "spring",
                stiffness: 240,
                damping: 20,
              }}
              style={{ transformOrigin: "512px 550px" }}
            />

            {/* 3. Front near-black pocket slides up to seal */}
            <Motion.path
              fill="#171717"
              d="M160 482 A78 78 0 0 1 242 404 L790 436 A78 78 0 0 1 864 514 V722 A104 104 0 0 1 760 826 H264 A104 104 0 0 1 160 722 Z"
              initial={{ opacity: 0, y: 220 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.44, duration: 0.46, ease: EASE_FLIGHT }}
            />
          </g>

          {/* 4. White rounded checkmark draws itself */}
          <Motion.path
            d="M278 656 L344 720 L466 592"
            stroke="#FFFFFF"
            strokeWidth="48"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { delay: 0.78, duration: 0.4, ease: EASE_FLIGHT },
              opacity: { delay: 0.78, duration: 0.08 },
            }}
          />
        </svg>
      </Motion.div>
    </div>
  );
};

export default IntroLoader;
