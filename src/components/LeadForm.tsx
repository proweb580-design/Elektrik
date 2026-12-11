"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, m } from "framer-motion";
import { ChevronDown, CircleCheck, LoaderCircle, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { SITE } from "@/config/site";
import type { Dict } from "@/content/ru";
import { leadSchema, objectTypes, type LeadFormInput, type LeadInput } from "@/lib/lead-schema";
import type { Locale } from "@/lib/locales";
import { formatPhone } from "@/lib/phone";

/** Same curve as --ease-out in globals.css. */
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

type Props = {
  locale: Locale;
  t: Dict["form"];
  services: { slug: string; title: string }[];
  /** Where the form sits, sent to Telegram as the lead source: "home", "service", "contacts". */
  placement: string;
};

type Status = "idle" | "success" | "duplicate" | "server" | "rateLimited" | "invalid";

export function LeadForm({ locale, t, services, placement }: Props) {
  const id = useId();
  const pathname = usePathname();
  const startedAt = useRef(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // The success card is shorter than the form: bring it into view so the visitor sees the confirmation.
  useEffect(() => {
    if (status === "success" || status === "duplicate") successRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [status]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormInput, unknown, LeadInput>({
    resolver: zodResolver(leadSchema),
    defaultValues: { name: "", phone: "", service: "", address: "", comment: "", language: locale },
  });

  const onSubmit = async (values: LeadInput) => {
    setStatus("idle");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...values,
          source: `${pathname} · ${placement}`,
          website: honeypot.current?.value ?? "",
          fillMs: Date.now() - startedAt.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { duplicate?: boolean };
      if (res.ok) {
        setStatus(data.duplicate ? "duplicate" : "success");
        reset();
      } else {
        setStatus(res.status === 429 ? "rateLimited" : res.status === 400 ? "invalid" : "server");
      }
    } catch {
      setStatus("server");
    }
  };

  const errorText = (message?: string) =>
    message ? (t.errors[message as keyof typeof t.errors] ?? t.errors.required) : undefined;

  if (status === "success" || status === "duplicate") {
    return (
      <m.div
        ref={successRef}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
        className="flex flex-col items-center px-4 py-10 text-center"
        role="status"
        aria-live="polite"
      >
        <span className="grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
          <CircleCheck className="size-9" aria-hidden />
        </span>
        <h3 className="mt-5 text-2xl font-extrabold text-navy">{t.successTitle}</h3>
        <p className="mt-3 max-w-sm text-muted">{status === "duplicate" ? t.duplicateText : t.successText}</p>
        <button
          type="button"
          className="btn-outline mt-7"
          onClick={() => {
            startedAt.current = Date.now();
            setStatus("idle");
          }}
        >
          {t.again}
        </button>
      </m.div>
    );
  }

  return (
    <form onSubmit={(e) => handleSubmit(onSubmit)(e)} noValidate className="relative grid gap-4 sm:grid-cols-2" aria-busy={isSubmitting}>
      <Field id={`${id}-name`} label={t.name} error={errorText(errors.name?.message)} required>
        <input
          id={`${id}-name`}
          className="field"
          autoComplete="name"
          placeholder={t.namePh}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? `${id}-name-err` : undefined}
          {...register("name")}
        />
      </Field>

      <Field id={`${id}-phone`} label={t.phone} error={errorText(errors.phone?.message)} required>
        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <input
              id={`${id}-phone`}
              ref={field.ref}
              name={field.name}
              className="field"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+998 (__) ___-__-__"
              value={field.value}
              onChange={(e) => field.onChange(formatPhone(e.target.value))}
              onFocus={() => !field.value && field.onChange("+998 ")}
              onBlur={() => {
                if (field.value.trim() === "+998") field.onChange("");
                field.onBlur();
              }}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? `${id}-phone-err` : undefined}
            />
          )}
        />
      </Field>

      <Field id={`${id}-service`} label={t.service} error={errorText(errors.service?.message)} required>
        <div className="relative">
          <select
            id={`${id}-service`}
            className="field appearance-none pr-10"
            aria-invalid={!!errors.service}
            aria-describedby={errors.service ? `${id}-service-err` : undefined}
            {...register("service")}
          >
            <option value="" disabled>
              {t.servicePh}
            </option>
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
            <option value="other">{t.otherService}</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
        </div>
      </Field>

      <Field id={`${id}-object`} label={t.objectType} error={errorText(errors.objectType?.message)} required>
        <div className="relative">
          <select
            id={`${id}-object`}
            className="field appearance-none pr-10"
            defaultValue=""
            aria-invalid={!!errors.objectType}
            aria-describedby={errors.objectType ? `${id}-object-err` : undefined}
            {...register("objectType")}
          >
            <option value="" disabled>
              {t.objectTypePh}
            </option>
            {objectTypes.map((type) => (
              <option key={type} value={type}>
                {t.objectTypes[type]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
        </div>
      </Field>

      <Field id={`${id}-address`} label={t.address} error={errorText(errors.address?.message)} required className="sm:col-span-2">
        <input
          id={`${id}-address`}
          className="field"
          autoComplete="street-address"
          placeholder={t.addressPh}
          aria-invalid={!!errors.address}
          aria-describedby={errors.address ? `${id}-address-err` : undefined}
          {...register("address")}
        />
      </Field>

      <Field id={`${id}-comment`} label={t.comment} error={errorText(errors.comment?.message)} className="sm:col-span-2">
        <textarea
          id={`${id}-comment`}
          rows={3}
          className="field resize-y"
          placeholder={t.commentPh}
          aria-invalid={!!errors.comment}
          {...register("comment")}
        />
      </Field>

      {/* Honeypot: invisible to people and screen readers, bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label>
          Website
          <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="sm:col-span-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-muted">
          <input
            type="checkbox"
            className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-primary"
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? `${id}-consent-err` : undefined}
            {...register("consent")}
          />
          <span>
            {t.consentBefore}
            <Link href={`/${locale}/privacy`} className="font-semibold text-primary underline-offset-2 hover:underline" target="_blank">
              {t.consentLink}
            </Link>
            {t.consentAfter}
          </span>
        </label>
        {errors.consent && (
          <p id={`${id}-consent-err`} className="mt-1.5 text-sm text-red-600">
            {errorText(errors.consent.message)}
          </p>
        )}
      </div>

      <AnimatePresence>
        {(status === "server" || status === "rateLimited" || status === "invalid") && (
          <m.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_OUT } }}
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2"
          >
            {t.errors[status]}{" "}
            {status !== "invalid" && (
              <a href={SITE.phoneHref} className="inline-flex items-center gap-1 font-bold whitespace-nowrap underline">
                <Phone className="size-3.5" aria-hidden /> {SITE.phone}
              </a>
            )}
          </m.div>
        )}
      </AnimatePresence>

      <button type="submit" className="btn-primary w-full sm:col-span-2" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <LoaderCircle className="size-4 animate-[spin_0.7s_linear_infinite]" aria-hidden /> {t.sending}
          </>
        ) : (
          t.submit
        )}
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  required,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 ${className ?? ""}`}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-navy">
        {label} {required && <span className="text-primary">*</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
