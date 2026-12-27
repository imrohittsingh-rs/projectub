import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "motion/react";
import { AvatarCircles } from "./AvatarCircles";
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

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActionIndex((index) => (index + 1) % heroActions.length);
    }, 2200);

    return () => window.clearInterval(intervalId);
  }, []);

  const activeAction = heroActions[actionIndex];
  const ActiveIcon = activeAction.icon;

  return (
    <section className="relative overflow-hidden bg-[#fafafa] pb-20 pt-10 md:pb-28 md:pt-16">
      <div className="mx-auto max-w-6xl px-4 text-center read-only:select-none sm:px-6 lg:px-8">
        <Motion.div
          aria-hidden="true"
          className="mb-6 flex justify-center"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <AvatarCircles avatarUrls={teamAvatars} />
        </Motion.div>

        <Motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.5, ease: "easeOut" }}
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
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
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

        <Motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.16, duration: 0.45, ease: "easeOut" }}
          className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-[#4d4d4d] sm:text-base md:text-[17px]"
        >
          Manage projects, subtasks, and team notes in one workspace.
        </Motion.p>

        <Motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.45, ease: "easeOut" }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link
            to="/features"
            className="w-full rounded-md border border-[#ebebeb] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#171717] shadow-2xs transition-colors hover:border-[#d4d4d4] hover:bg-[#f9f9f9] sm:w-auto"
          >
            Explore Platform
          </Link>
          <Link
            to="/signup"
            id="hero-signup-btn"
            className="w-full rounded-md bg-[#171717] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-xs transition-colors hover:bg-[#2b2b2b] sm:w-auto"
          >
            Get Started
          </Link>
        </Motion.div>

        <Motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.55, ease: "easeOut" }}
          className="mx-auto mt-14 max-w-5xl overflow-hidden rounded-t-xl border border-b-0 border-[#ebebeb] bg-white"
        >
          <div className="relative w-full overflow-hidden bg-white">
            <img
              src="/assets/dashboard-preview.webp"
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
      </div>
    </section>
  );
};

export default Hero;
