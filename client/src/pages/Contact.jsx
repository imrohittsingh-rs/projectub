import { useState } from "react";
import { motion as Motion } from "motion/react";
import {
  ArrowRightIcon,
  ChatIcon,
  RefreshIcon,
  UserCircleIcon,
} from "../components/icons";
import ReturnRightArrow from "../components/ReturnRightArrow";
import Dropdown from "../components/Dropdown";
import { submitContactForm } from "../services/contactService";
import toast from "../utils/toast.js";
import { EMAIL_REGEX } from "../utils/validation";

const TOPIC_OPTIONS = [
  { value: "Teams and projects", label: "Teams and projects" },
  { value: "Account support", label: "Account support" },
  { value: "Feedback or something else", label: "Feedback or something else" },
];

const initialForm = { name: "", email: "", subject: "", message: "" };

const validateField = (name, value) => {
  const trimmedValue = value.trim();

  if (name === "name") {
    if (!trimmedValue) return "Please enter your name.";
    if (trimmedValue.length < 2) return "Name must be at least 2 characters.";
  }

  if (name === "email") {
    if (!trimmedValue) return "Please enter your email address.";
    if (!EMAIL_REGEX.test(trimmedValue)) {
      return "Enter a valid email address.";
    }
  }

  if (name === "subject" && !trimmedValue) {
    return "Please select a topic.";
  }

  if (name === "message") {
    if (!trimmedValue) return "Please enter a message.";
    if (trimmedValue.length < 10) {
      return "Message must be at least 10 characters.";
    }
  }

  return "";
};

const fieldClassName = (hasError) =>
  `w-full rounded-[6px] border bg-white px-3 text-sm text-[#171717] transition-all focus:outline-none focus:ring-2 ${
    hasError
      ? "border-[#ee0000] focus:border-[#ee0000] focus:ring-[#fee2e2]"
      : "border-[#ebebeb] focus:border-[#0070f3] focus:ring-[#d3e5ff]"
  }`;

const Contact = () => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = Object.fromEntries(
      Object.entries(form).map(([name, value]) => [
        name,
        validateField(name, value),
      ]),
    );
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      setFeedback(null);
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await submitContactForm({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setForm(initialForm);
      setErrors({});
      setFeedback({
        type: "success",
        text: "Message sent. We'll get back to you soon.",
      });
      toast.success("Message sent successfully");
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        "Unable to send your message right now. Please try again.";
      setFeedback({ type: "error", text: message });
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    if (errors[event.target.name]) {
      setErrors((current) => ({
        ...current,
        [event.target.name]: validateField(
          event.target.name,
          event.target.value,
        ),
      }));
    }
  };

  const validateOnBlur = (event) => {
    const { name, value } = event.target;
    setErrors((current) => ({
      ...current,
      [name]: validateField(name, value),
    }));
  };

  const actions = [
    {
      title: "Teams and projects",
      subtitle: "Need help getting your workspace organized?",
      icon: <UserCircleIcon className="h-4 w-4 text-orange-500" aria-hidden />,
      bg: "bg-orange-50",
    },
    {
      title: "Something else",
      subtitle: "Share feedback, a question, or an idea.",
      icon: <ChatIcon className="h-4 w-4 text-purple-500" aria-hidden />,
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20">
      <Motion.header
        className="mx-auto max-w-2xl pt-8 pb-12 text-center sm:pb-16"
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        <Motion.h1
          className="text-4xl font-extrabold leading-tight tracking-tight text-gray-950 md:text-5xl"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          Contact us
        </Motion.h1>
        <Motion.p
          className="mx-auto mt-3 max-w-xl text-base leading-6 text-[#4d4d4d]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
        >
          Have a question about Projectub? Tell us what you're working on.
        </Motion.p>
      </Motion.header>

      <main className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <Motion.section
          aria-labelledby="contact-intro-title"
          className="lg:pt-2"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
        >
          <h2
            id="contact-intro-title"
            className="mt-3 max-w-md text-2xl md:text-3xl font-semibold leading-tight tracking-[-0.8px]"
          >
            Need more information? <br /> Get in touch with us
          </h2>
          <p className="mt-4 max-w-md text-xs md:text-sm leading-6 text-[#4d4d4d]">
            From organizing your first project to managing your team, send us a
            note and tell us how we can help.
          </p>

          <div className="mt-8 space-y-3">
            {actions.map(({ title, subtitle, icon, bg }, index) => (
              <Motion.div
                key={title}
                className="flex min-w-0 items-start gap-4 rounded-3xl border border-[#ebebeb] bg-white px-4 py-3 sm:px-5"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                transition={{
                  duration: 0.25,
                  delay: 0.16 + index * 0.07,
                  ease: "easeOut",
                }}
              >
                <div
                  className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center shrink-0 border border-gray-200/50`}
                >
                  {icon}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="flex min-w-0 items-center gap-2 text-base font-medium text-[#171717]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-[#00c853]"
                    />
                    <span className="truncate">{title}</span>
                  </h3>
                  <p className="flex items-start gap-2 text-sm leading-5 text-[#8f8f8f]">
                    <ReturnRightArrow className="mt-0.5 h-3.5 w-3.5 shrink-0 text-black" />
                    <span className="min-w-0 break-words">{subtitle}</span>
                  </p>
                </div>
              </Motion.div>
            ))}
          </div>
        </Motion.section>

        <Motion.section
          aria-labelledby="contact-form-title"
          className="rounded-xl border border-[#ebebeb] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-8"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14, ease: "easeOut" }}
        >
          <div className="mb-6">
            <h2
              id="contact-form-title"
              className="text-2xl font-semibold tracking-[-0.4px]"
            >
              Send a message
            </h2>
            <p className="mt-2 text-sm leading-5 text-[#8f8f8f]">
              Fill in the form and let us know how we can help.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-sm font-medium tracking-[-0.28px]"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  onBlur={validateOnBlur}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "contact-name-error" : undefined
                  }
                  placeholder="Your name"
                  className={`h-10 ${fieldClassName(Boolean(errors.name))} placeholder:text-[#a1a1a1]`}
                />
                {errors.name && (
                  <p
                    id="contact-name-error"
                    role="alert"
                    className="mt-1 text-xs text-[#ee0000]"
                  >
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-sm font-medium tracking-[-0.28px]"
                >
                  Work email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  onBlur={validateOnBlur}
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "contact-email-error" : undefined
                  }
                  placeholder="you@company.com"
                  className={`h-10 ${fieldClassName(Boolean(errors.email))} placeholder:text-[#a1a1a1]`}
                />
                {errors.email && (
                  <p
                    id="contact-email-error"
                    role="alert"
                    className="mt-1 text-xs text-[#ee0000]"
                  >
                    {errors.email}
                  </p>
                )}
              </div>
            </div>
            <div>
              <label
                htmlFor="contact-subject"
                className="mb-1.5 block text-sm font-medium tracking-[-0.28px]"
              >
                What can we help with?
              </label>
              <Dropdown
                id="contact-subject"
                value={form.subject}
                onChange={(value) => {
                  setForm((current) => ({ ...current, subject: value }));
                  if (errors.subject) {
                    setErrors((current) => ({
                      ...current,
                      subject: validateField("subject", value),
                    }));
                  }
                }}
                onBlur={() =>
                  setErrors((current) => ({
                    ...current,
                    subject: validateField("subject", form.subject),
                  }))
                }
                options={TOPIC_OPTIONS}
                placeholder="Select a topic"
                ariaLabel="What can we help with?"
                ariaInvalid={Boolean(errors.subject)}
                ariaDescribedBy={
                  errors.subject ? "contact-subject-error" : undefined
                }
                buttonClassName={`h-10 rounded-[6px] border bg-white px-3 text-sm text-[#171717] ${
                  errors.subject ? "border-[#ee0000]" : "border-[#ebebeb]"
                }`}
              />
              {errors.subject && (
                <p
                  id="contact-subject-error"
                  role="alert"
                  className="mt-1 text-xs text-[#ee0000]"
                >
                  {errors.subject}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-sm font-medium tracking-[-0.28px]"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                value={form.message}
                onChange={updateField}
                onBlur={validateOnBlur}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message ? "contact-message-error" : undefined
                }
                rows={6}
                placeholder="Tell us a little about what you need…"
                className={`${fieldClassName(Boolean(errors.message))} resize-y py-2.5 text-sm leading-5 placeholder:text-[#a1a1a1]`}
              />
              {errors.message && (
                <p
                  id="contact-message-error"
                  role="alert"
                  className="mt-1 text-xs text-[#ee0000]"
                >
                  {errors.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <Motion.button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#171717] px-4 text-sm font-medium text-white transition-colors hover:bg-[#262626] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0070f3] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                whileHover={submitting ? undefined : { y: -1 }}
                whileTap={submitting ? undefined : { scale: 0.98 }}
              >
                {submitting ? (
                  <>
                    <RefreshIcon aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send message
                    <ArrowRightIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
                  </>
                )}
              </Motion.button>
              {feedback && (
                <p
                  role="status"
                  className={`text-xs ${
                    feedback.type === "success" ? "text-[#13795b]" : "text-[#ee0000]"
                  }`}
                >
                  {feedback.text}
                </p>
              )}
            </div>
          </form>
        </Motion.section>
      </main>
    </div>
  );
};

export default Contact;
