import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion as Motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { AvatarCircles } from "./AvatarCircles";
import { EASE_OUT } from "../utils/motion";
import { CodeIcon, PencilEditIcon, RocketShipIcon } from "./icons";

const teamAvatars = [
  "/assets/image1.webp",
  "/assets/image2.webp",
  "/assets/image3.webp",
  "/assets/image4.webp",
  "/assets/image5.webp",
  "/assets/image6.webp",
];

const heroActions = [
  {
    label: "Create",
    icon: PencilEditIcon,
    color: "text-orange-500",
    tint: "bg-orange-50",
  },
  {
    label: "Build",
    icon: CodeIcon,
    color: "text-blue-500",
    tint: "bg-blue-50",
  },
  {
    label: "Ship",
    icon: RocketShipIcon,
    color: "text-green-500",
    tint: "bg-green-50",
  },
];

const Hero = () => {
  const [actionIndex, setActionIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    mass: 0.25,
  });

  // Top hero content drifts gently upward and softens as you scroll past it.
  const avatarsY = useTransform(smoothProgress, [0, 0.6], [0, -28]);
  const copyY = useTransform(smoothProgress, [0, 0.65], [0, -44]);
  const copyOpacity = useTransform(smoothProgress, [0, 0.55], [1, 0.2]);

  // Dashboard preview starts subtly tilted in 3D and flattens/expands as you scroll down.
  const previewRotateX = useTransform(smoothProgress, [0, 0.42], [10, 0]);
  const previewScale = useTransform(smoothProgress, [0, 0.42], [0.92, 1]);
  const previewY = useTransform(smoothProgress, [0, 0.55], [0, -22]);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const intervalId = window.setInterval(() => {
      setActionIndex((index) => (index + 1) % heroActions.length);
    }, 2200);

    return () => window.clearInterval(intervalId);
  }, [prefersReducedMotion]);

  const activeAction = heroActions[prefersReducedMotion ? 1 : actionIndex];
  const ActiveIcon = activeAction.icon;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#fafafa] pb-20 pt-10 md:pb-28 md:pt-16"
    >
      <div className="mx-auto max-w-6xl px-4 text-center read-only:select-none sm:px-6 lg:px-8">
        <Motion.div
          style={prefersReducedMotion ? undefined : { y: avatarsY, opacity: copyOpacity }}
          className="mb-6 flex justify-center will-change-transform"
        >
          <Motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? false : { y: -8, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ duration: 0.42, ease: EASE_OUT }}
          >
            <AvatarCircles avatarUrls={teamAvatars} />
          </Motion.div>
        </Motion.div>

        <Motion.div
          style={prefersReducedMotion ? undefined : { y: copyY, opacity: copyOpacity }}
          className="will-change-transform"
        >
          {/* Display Headline */}
          <Motion.h1
            initial={prefersReducedMotion ? false : { y: 12 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.46, delay: 0.03, ease: EASE_OUT }}
            className="mx-auto max-w-4xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-[#171717] sm:text-6xl md:text-7xl"
          >
            For <span className="font-editorial-italic font-normal">teams</span>{" "}
            who
            <br className="sm:inline" />
            <AnimatePresence mode="wait" initial={false}>
              <Motion.span
                key={activeAction.label}
                aria-label={activeAction.label}
                className={`inline-flex min-w-[4.2em] align-[0.08em] items-center justify-center gap-[0.22em] rounded-full px-[0.38em] py-[0.08em] text-[0.68em] font-medium tracking-[-0.03em] ${activeAction.tint} ${activeAction.color}`}
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.26, ease: EASE_OUT }}
              >
                <ActiveIcon
                  aria-hidden="true"
                  className="h-[0.95em] w-[0.95em] shrink-0"
                />
                {activeAction.label}
              </Motion.span>
            </AnimatePresence>{" "}
            together.
          </Motion.h1>

          {/* Sub-headline */}
          <Motion.p
            initial={prefersReducedMotion ? false : { y: 10 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.44, delay: 0.08, ease: EASE_OUT }}
            className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-[#4d4d4d] sm:text-base md:text-[17px]"
          >
            Manage projects, subtasks, and team notes in one workspace.
          </Motion.p>

          {/* Action CTAs */}
          <Motion.div
            initial={prefersReducedMotion ? false : { y: 10 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.42, delay: 0.12, ease: EASE_OUT }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Motion.div
              className="w-full sm:w-auto"
              whileHover={prefersReducedMotion ? undefined : { y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.15, ease: EASE_OUT }}
            >
              <Link
                to="/features"
                className="block w-full rounded-md border border-[#ebebeb] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#171717] shadow-2xs transition-colors hover:border-[#d4d4d4] hover:bg-[#f9f9f9] sm:w-auto"
              >
                Explore Platform
              </Link>
            </Motion.div>
            <Motion.div
              className="w-full sm:w-auto"
              whileHover={prefersReducedMotion ? undefined : { y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.15, ease: EASE_OUT }}
            >
              <Link
                to="/signup"
                id="hero-signup-btn"
                className="block w-full rounded-md bg-[#171717] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-xs transition-colors hover:bg-[#2b2b2b] sm:w-auto"
              >
                Get Started
              </Link>
            </Motion.div>
          </Motion.div>
        </Motion.div>

        {/* Product preview with scroll-linked 3D straighten & scale */}
        <div
          className="mx-auto mt-14 max-w-5xl"
          style={{ perspective: "1200px" }}
        >
          <Motion.div
            initial={prefersReducedMotion ? false : { y: 14 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.48, delay: 0.14, ease: EASE_OUT }}
          >
            <Motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      rotateX: previewRotateX,
                      scale: previewScale,
                      y: previewY,
                      transformOrigin: "center top",
                    }
              }
              className="overflow-hidden rounded-t-xl border border-b-0 border-[#ebebeb] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.06)] will-change-transform"
            >
              <div className="relative w-full overflow-hidden bg-white">
                <img
                  src="/assets/dashboard.webp"
                  alt="Preview of the Projectub dashboard, showing project summaries, recent tasks, and team projects"
                  className="block h-auto w-full select-none"
                  loading="eager"
                  fetchPriority="high"
                  decoding="sync"
                  draggable="false"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#fafafa] to-transparent sm:h-28"
                />
              </div>
            </Motion.div>
          </Motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
