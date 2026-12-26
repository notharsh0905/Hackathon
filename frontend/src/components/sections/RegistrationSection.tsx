"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { FOCUS_AREAS } from "@/data/event";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  isDevMockMode,
  RegistrationApiError,
  submitRegistration,
} from "@/services/registrationApi";
import type {
  ProgramLevel,
  RegistrationPayload,
  RegistrationSuccessResponse,
} from "@/types/registration";

type FieldName = keyof RegistrationPayload;

const PROGRAM_LEVELS: ProgramLevel[] = [
  "Undergraduate",
  "Postgraduate",
  "Research Scholar",
];

const INITIAL_VALUES: RegistrationPayload = {
  full_name: "",
  email: "",
  phone: "",
  program_level: "Undergraduate",
  department: "",
  roll_number: "",
  focus_area: FOCUS_AREAS[0].title,
  idea_title: "",
  idea_summary: "",
};

function validateField(
  name: FieldName,
  value: string | undefined
): string | undefined {
  const trimmed = (value || "").trim();
  switch (name) {
    case "full_name":
      if (trimmed.length < 2 || trimmed.length > 120) {
        return "Enter your full name (2–120 characters).";
      }
      return undefined;
    case "email":
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return "Enter a valid email address.";
      }
      return undefined;
    case "phone":
      if (!/^\+?[0-9\s-]{7,20}$/.test(trimmed)) {
        return "Enter a valid phone number (7–20 digits, optional +).";
      }
      return undefined;
    case "program_level":
      if (!PROGRAM_LEVELS.includes(trimmed as ProgramLevel)) {
        return "Select your academic level.";
      }
      return undefined;
    case "department":
      if (trimmed.length < 2 || trimmed.length > 120) {
        return "Enter your CSJMU department (2–120 characters).";
      }
      return undefined;
    case "roll_number":
      if (trimmed.length < 2 || trimmed.length > 50) {
        return "Enter your CSJMU roll number (2–50 characters).";
      }
      return undefined;
    case "focus_area":
      if (!trimmed) {
        return "Select a focus area.";
      }
      return undefined;
    case "idea_title":
      if (trimmed.length > 200) {
        return "Idea title must be 200 characters or fewer.";
      }
      return undefined;
    case "idea_summary":
      if (trimmed.length > 2000) {
        return "Idea summary must be 2000 characters or fewer.";
      }
      return undefined;
  }
}

export function RegistrationSection() {
  const [values, setValues] = useState<RegistrationPayload>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldName, string>>
  >({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {}
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<RegistrationSuccessResponse | null>(
    null
  );

  const formRef = useRef<HTMLFormElement>(null);
  const mockMode = isDevMockMode();

  useEffect(() => {
    const onSelectFocus = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail) {
        setValues((prev) => ({ ...prev, focus_area: customEvent.detail }));
      }
    };
    window.addEventListener("sustainovate:select-focus", onSelectFocus);
    return () => {
      window.removeEventListener("sustainovate:select-focus", onSelectFocus);
    };
  }, []);

  function handleChange(name: FieldName, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
    setServerError(null);
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function handleBlur(name: FieldName) {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, values[name]);
    setFieldErrors((prev) => ({ ...prev, [name]: err }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors: Partial<Record<FieldName, string>> = {};
    const fieldOrder: FieldName[] = [
      "full_name",
      "email",
      "phone",
      "program_level",
      "department",
      "roll_number",
      "focus_area",
      "idea_title",
      "idea_summary",
    ];

    for (const key of fieldOrder) {
      const err = validateField(key, values[key]);
      if (err) nextErrors[key] = err;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setTouched({
        full_name: true,
        email: true,
        phone: true,
        program_level: true,
        department: true,
        roll_number: true,
        focus_area: true,
        idea_title: true,
        idea_summary: true,
      });
      const firstInvalid = fieldOrder.find((key) => nextErrors[key]);
      if (firstInvalid && formRef.current) {
        const el = formRef.current.elements.namedItem(
          firstInvalid
        ) as HTMLElement | null;
        el?.focus();
      }
      return;
    }

    setIsSubmitting(true);
    setServerError(null);

    try {
      const payload: RegistrationPayload = {
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        program_level: values.program_level,
        department: values.department.trim(),
        roll_number: values.roll_number.trim(),
        focus_area: values.focus_area,
      };
      if (values.idea_title?.trim()) {
        payload.idea_title = values.idea_title.trim();
      }
      if (values.idea_summary?.trim()) {
        payload.idea_summary = values.idea_summary.trim();
      }

      const result = await submitRegistration(payload);
      setSuccess(result);
      setValues(INITIAL_VALUES);
      setTouched({});
      setFieldErrors({});
    } catch (err) {
      if (err instanceof RegistrationApiError) {
        setServerError(err.message);
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
      } else {
        setServerError(
          "An unexpected error occurred while submitting your registration."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="register"
      className="scroll-mt-20 border-t border-dashed border-hairline bg-ink py-14 sm:py-20 lg:py-28"
    >
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <SectionHeader
              eyebrow="Registration"
              line1="Free entry,"
              line2="Register now."
              lead={
                <>
                  <p>
                    Registration is free and open to CSJMU Undergraduate,
                    Postgraduate, and Research Scholars until{" "}
                    <span className="text-lime">26 January 2027</span>.
                  </p>
                  {mockMode && (
                    <p className="mt-4 border border-dashed border-lime/60 bg-lime-deep/50 px-3 py-2 font-plex text-xs text-lime">
                      DEV-ONLY MOCK ADAPTER ACTIVE: Backend API URL is not
                      configured (`NEXT_PUBLIC_API_BASE_URL`). Submissions are
                      simulated locally for development verification only.
                    </p>
                  )}
                </>
              }
            />
          </div>

          <div className="brackets border border-dashed border-hairline bg-surface p-6 sm:p-8">
            {success ? (
              <div
                role="status"
                aria-live="polite"
                className="space-y-4 font-plex text-sm"
              >
                <p className="inline-block border border-lime px-2.5 py-1 font-pixel text-[10px] uppercase tracking-[0.2em] text-lime">
                  {success.mode === "dev-mock"
                    ? "DEV MOCK CONFIRMED"
                    : "REGISTRATION CONFIRMED"}
                </p>
                <h3 className="font-display text-2xl text-bright">
                  You are registered for SUSTAINOVATE 2027.
                </h3>
                <p className="text-lightgray">{success.message}</p>
                <p className="border-t border-dashed border-hairline pt-4 text-xs text-bright">
                  Reference ID:{" "}
                  <span className="font-semibold text-lime">
                    {success.registrationId}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setSuccess(null)}
                  className="mt-2 inline-flex min-h-11 items-center border border-hairline bg-ink px-5 font-plex text-sm text-bright transition-colors hover:border-lime hover:text-lime"
                >
                  Submit another registration
                </button>
              </div>
            ) : (
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                noValidate
                aria-labelledby="register-form-heading"
                className="space-y-5"
              >
                <h3
                  id="register-form-heading"
                  className="font-pixel text-xs uppercase tracking-[0.2em] text-lime"
                >
                  PARTICIPANT DETAILS
                </h3>

                {serverError && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="border border-danger bg-danger-deep px-4 py-3 font-plex text-xs text-danger"
                  >
                    {serverError}
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-full_name"
                    className="font-plex text-xs font-medium text-bright"
                  >
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="reg-full_name"
                    name="full_name"
                    type="text"
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    value={values.full_name}
                    onChange={(e) => handleChange("full_name", e.target.value)}
                    onBlur={() => handleBlur("full_name")}
                    aria-invalid={Boolean(
                      touched.full_name && fieldErrors.full_name
                    )}
                    aria-describedby={
                      fieldErrors.full_name ? "err-full_name" : undefined
                    }
                    className="min-h-12 w-full border border-hairline bg-ink px-3.5 py-2.5 font-plex text-base text-bright placeholder:text-lightgray transition-colors focus:border-lime"
                    placeholder="e.g. Aarav Sharma"
                  />
                  {touched.full_name && fieldErrors.full_name && (
                    <span
                      id="err-full_name"
                      className="font-plex text-xs text-danger"
                    >
                      {fieldErrors.full_name}
                    </span>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="reg-email"
                      className="font-plex text-xs font-medium text-bright"
                    >
                      Email Address <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={values.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      onBlur={() => handleBlur("email")}
                      aria-invalid={Boolean(touched.email && fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? "err-email" : undefined
                      }
                      className="min-h-12 w-full border border-hairline bg-ink px-3.5 py-2.5 font-plex text-base text-bright placeholder:text-lightgray transition-colors focus:border-lime"
                      placeholder="name@csjmu.ac.in"
                    />
                    {touched.email && fieldErrors.email && (
                      <span
                        id="err-email"
                        className="font-plex text-xs text-danger"
                      >
                        {fieldErrors.email}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="reg-phone"
                      className="font-plex text-xs font-medium text-bright"
                    >
                      Phone Number <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      enterKeyHint="next"
                      value={values.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      onBlur={() => handleBlur("phone")}
                      aria-invalid={Boolean(touched.phone && fieldErrors.phone)}
                      aria-describedby={
                        fieldErrors.phone ? "err-phone" : undefined
                      }
                      className="min-h-12 w-full border border-hairline bg-ink px-3.5 py-2.5 font-plex text-base text-bright placeholder:text-lightgray transition-colors focus:border-lime"
                      placeholder="+91 9876543210"
                    />
                    {touched.phone && fieldErrors.phone && (
                      <span
                        id="err-phone"
                        className="font-plex text-xs text-danger"
                      >
                        {fieldErrors.phone}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="reg-department"
                      className="font-plex text-xs font-medium text-bright"
                    >
                      Department <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="reg-department"
                      name="department"
                      type="text"
                      required
                      enterKeyHint="next"
                      value={values.department}
                      onChange={(e) =>
                        handleChange("department", e.target.value)
                      }
                      onBlur={() => handleBlur("department")}
                      aria-invalid={Boolean(
                        touched.department && fieldErrors.department
                      )}
                      aria-describedby={
                        fieldErrors.department ? "err-department" : undefined
                      }
                      className="min-h-12 w-full border border-hairline bg-ink px-3.5 py-2.5 font-plex text-base text-bright placeholder:text-lightgray transition-colors focus:border-lime"
                      placeholder="e.g. Computer Science"
                    />
                    {touched.department && fieldErrors.department && (
                      <span
                        id="err-department"
                        className="font-plex text-xs text-danger"
                      >
                        {fieldErrors.department}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="reg-roll_number"
                      className="font-plex text-xs font-medium text-bright"
                    >
                      CSJMU Roll Number <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="reg-roll_number"
                      name="roll_number"
                      type="text"
                      required
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={values.roll_number}
                      onChange={(e) =>
                        handleChange("roll_number", e.target.value)
                      }
                      onBlur={() => handleBlur("roll_number")}
                      aria-invalid={Boolean(
                        touched.roll_number && fieldErrors.roll_number
                      )}
                      aria-describedby={
                        fieldErrors.roll_number ? "err-roll_number" : undefined
                      }
                      className="min-h-12 w-full border border-hairline bg-ink px-3.5 py-2.5 font-plex text-base text-bright placeholder:text-lightgray transition-colors focus:border-lime"
                      placeholder="e.g. CSJMU-2027-001"
                    />
                    {touched.roll_number && fieldErrors.roll_number && (
                      <span
                        id="err-roll_number"
                        className="font-plex text-xs text-danger"
                      >
                        {fieldErrors.roll_number}
                      </span>
                    )}
                  </div>
                </div>

                <fieldset className="space-y-2.5">
                  <legend className="font-plex text-xs font-medium text-bright">
                    Program Level (CSJMU) <span aria-hidden="true">*</span>
                  </legend>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {PROGRAM_LEVELS.map((level) => {
                      const checked = values.program_level === level;
                      return (
                        <label
                          key={level}
                          className={`flex min-h-12 cursor-pointer items-center gap-2.5 border px-3 py-2 font-plex text-xs transition-colors ${
                            checked
                              ? "border-lime bg-ink text-lime"
                              : "border-hairline bg-ink/60 text-lightgray hover:border-lime/60"
                          }`}
                        >
                          <input
                            type="radio"
                            name="program_level"
                            value={level}
                            checked={checked}
                            onChange={(e) =>
                              handleChange("program_level", e.target.value)
                            }
                            className="accent-[#daff52]"
                          />
                          <span>{level}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-focus_area"
                    className="font-plex text-xs font-medium text-bright"
                  >
                    Focus Area <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="reg-focus_area"
                    name="focus_area"
                    required
                    value={values.focus_area}
                    onChange={(e) => handleChange("focus_area", e.target.value)}
                    onBlur={() => handleBlur("focus_area")}
                    className="min-h-12 w-full border border-hairline bg-ink px-3.5 py-2.5 font-plex text-base text-bright transition-colors focus:border-lime"
                  >
                    {FOCUS_AREAS.map((area) => (
                      <option key={area.slug} value={area.title}>
                        {area.number} — {area.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-idea_title"
                    className="font-plex text-xs font-medium text-bright"
                  >
                    Idea Title{" "}
                    <span className="text-lightgray">(optional)</span>
                  </label>
                  <input
                    id="reg-idea_title"
                    name="idea_title"
                    type="text"
                    maxLength={200}
                    enterKeyHint="next"
                    value={values.idea_title || ""}
                    onChange={(e) => handleChange("idea_title", e.target.value)}
                    onBlur={() => handleBlur("idea_title")}
                    className="min-h-12 w-full border border-hairline bg-ink px-3.5 py-2.5 font-plex text-base text-bright placeholder:text-lightgray transition-colors focus:border-lime"
                    placeholder="e.g. Solar Microgrid Monitor"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-idea_summary"
                    className="font-plex text-xs font-medium text-bright"
                  >
                    Idea Summary{" "}
                    <span className="text-lightgray">(optional)</span>
                  </label>
                  <textarea
                    id="reg-idea_summary"
                    name="idea_summary"
                    rows={3}
                    maxLength={2000}
                    value={values.idea_summary || ""}
                    onChange={(e) =>
                      handleChange("idea_summary", e.target.value)
                    }
                    onBlur={() => handleBlur("idea_summary")}
                    className="w-full border border-hairline bg-ink px-3.5 py-2.5 font-plex text-base text-bright placeholder:text-lightgray transition-colors focus:border-lime"
                    placeholder="Briefly describe your sustainability venture concept"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-12 w-full items-center justify-center bg-bright px-6 font-plex text-sm font-medium text-ink transition-colors hover:bg-lime disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Submitting..."
                    : "Complete Free Registration →"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
