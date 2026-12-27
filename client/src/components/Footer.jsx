import { Link } from "react-router-dom";
import { motion as Motion } from "motion/react";
import {
  ArrowRightIcon,
  GithubIcon,
  LinkedinIcon,
  TwitterIcon,
} from "./icons";

const footerSections = [
  {
    title: "Product",
    links: [{ label: "Features", to: "/features" }],
  },
  {
    title: "Resources",
    links: [
      { label: "Help & Support", to: "/contact" },
      { label: "FAQ", to: "/features" },
      { label: "Contact Us", to: "/contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log In", to: "/login" },
      { label: "Get Started", to: "/signup" },
      { label: "Dashboard", to: "/dashboard" },
      { label: "Forgot Password", to: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/features" },
      { label: "Contact", to: "/contact" },
      {
        label: "GitHub",
        href: "https://github.com/imrohittsingh-rs",
        external: true,
      },
      {
        label: "Twitter / X",
        href: "https://twitter.com/imrohittsingh",
        external: true,
      },
      {
        label: "LinkedIn",
        href: "https://linkedin.com/in/imrohittsingh",
        external: true,
      },
    ],
  },
];

const socialLinks = [
  {
    name: "GitHub",
    icon: GithubIcon,
    href: "https://github.com/imrohittsingh-rs",
  },
  {
    name: "Twitter / X",
    icon: TwitterIcon,
    href: "https://twitter.com/imrohittsingh",
  },
  {
    name: "LinkedIn",
    icon: LinkedinIcon,
    href: "https://linkedin.com/in/imrohittsingh",
  },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full overflow-hidden bg-[#fafafa] px-4 pb-4 pt-12 font-geist text-[#4d4d4d] sm:px-6 sm:pb-6 sm:pt-16 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 w-full border-t border-[#ebebeb] sm:mb-14" />

        <Motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="flex flex-col justify-between gap-10 lg:flex-row lg:gap-16"
        >
          <div className="flex max-w-sm flex-col items-start gap-4">
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5 focus:outline-none"
              aria-label="Projectub Home"
            >
              <img
                src="/assets/logo.svg"
                alt="Projectub Logo"
                className="h-7 w-7 object-contain transition-transform duration-200 group-hover:scale-105 sm:h-8 sm:w-8"
              />
              <span className="text-base font-semibold tracking-tight text-[#171717] sm:text-lg">
                Projectub
              </span>
            </Link>

            <p className="text-xs leading-relaxed text-[#666666] sm:text-[13px]">
              Organize projects, manage tasks and subtasks, track progress, and
              collaborate with your team efficiently.
            </p>

            <Link
              to="/signup"
              className="group inline-flex items-center gap-2 rounded-lg bg-[#171717] px-5 py-2.5 text-xs font-medium text-white shadow-sm transition-all hover:bg-black sm:text-[13px]"
            >
              <span>Get Started Free</span>
              <ArrowRightIcon
                className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>

            <div className="flex items-center gap-2 pt-1 text-xs text-[#737373]">
              <span className="text-[11px] text-[#8f8f8f]">Follow us</span>
              <div className="flex items-center gap-1">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                      className="rounded-md p-1.5 transition-colors hover:bg-[#ededed] hover:text-[#171717] focus:outline-none"
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-4 lg:gap-10">
            {footerSections.map((section) => (
              <div key={section.title} className="flex flex-col gap-3">
                <h3 className="text-xs font-semibold tracking-tight text-[#171717] sm:text-[13px]">
                  {section.title}
                </h3>
                <ul className="flex flex-col gap-2">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-xs text-[#666666] transition-colors duration-150 hover:text-[#171717] sm:text-[13px]"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.to}
                          className="block text-xs text-[#666666] transition-colors duration-150 hover:text-[#171717] sm:text-[13px]"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Motion.div>

        <div className="mt-12 flex w-full flex-col items-center justify-between gap-4 border-t border-[#ebebeb] pt-6 text-xs text-[#8f8f8f] sm:mt-16 sm:flex-row">
          <p className="select-none text-center sm:text-left">
            &copy; {currentYear} Projectub. All rights reserved.
          </p>
          <div className="flex items-center gap-3 text-[11px] text-[#8f8f8f]">
            <span>With ❤ by Rohit Singh</span>
          </div>
        </div>
      </div>

      <Motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="-mb-2 mt-8 flex w-full select-none items-center justify-center overflow-hidden pointer-events-none sm:-mb-4 sm:mt-12"
      >
        <span className="inline-block select-none whitespace-nowrap text-center font-geist font-extrabold leading-[0.8] tracking-tighter footer-watermark-text">
          projectub
        </span>
      </Motion.div>
    </footer>
  );
};

export default Footer;
