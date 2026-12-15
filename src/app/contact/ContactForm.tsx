"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import j from "@/components/join/join.module.css";
import styles from "./contact.module.css";

/* 보내는 값은 예전 폼과 똑같다 — /api/contact 가 받는 이름·값(projectType·budget 코드)을 바꾸지 않는다 */
interface FormData {
  name: string;
  company: string;
  phone: string;
  email: string;
  projectType: string;
  budget: string;
  deadline: string;
  reference: string;
  message: string;
  privacyConsent: boolean;
  honeypot: string;
}

const initialForm: FormData = {
  name: "", company: "", phone: "", email: "",
  projectType: "", budget: "", deadline: "", reference: "",
  message: "", privacyConsent: false, honeypot: "",
};

const PROJECT_TYPES = [
  { value: "youtube", label: "유튜브 마케팅 (ROAS 연계)" },
  { value: "cf", label: "TV/온라인 CF (실사 촬영)" },
  { value: "corporate", label: "기업/브랜드 홍보영상" },
  { value: "3d", label: "3D/2D 애니메이션" },
  { value: "other", label: "기타" },
];

const BUDGETS = [
  { value: "500", label: "500만 원 이하" },
  { value: "1000", label: "500만 원 ~ 1,000만 원" },
  { value: "3000", label: "1,000만 원 ~ 3,000만 원" },
  { value: "5000+", label: "3,000만 원 이상 (대형 프로젝트)" },
  { value: "undecided", label: "아직 미정 (상담 후 결정)" },
];

/* 홈의 「입점·전시 신청」(?type=hanok) · 「채용·제휴 문의」(?type=partner)도 이 폼으로 온다 — 알맞은 칸을 미리 골라 둔다 */
const ENTRY_NOTES: Record<string, string> = {
  hanok: "한옥 입점·전시 문의도 이 양식으로 받아요. 분야는 ‘기타’로 골라 두었어요. 판매·전시하고 싶은 내용과 원하는 시기를 문의 내용에 적어 주세요.",
  partner: "채용·제휴 문의도 이 양식으로 받아요. 분야는 ‘기타’, 예산은 ‘아직 미정’으로 골라 두었어요. 함께하고 싶은 일을 문의 내용에 적어 주세요.",
};

/* 서버(/api/contact)와 같은 기준 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^01[016789]-?\d{3,4}-?\d{4}$/;
const MAX = { name: 50, company: 100, phone: 20, email: 254, message: 5000, reference: 1000 };

type ErrorKey = "name" | "company" | "phone" | "email" | "projectType" | "budget" | "reference" | "message" | "privacyConsent";
type Errors = Partial<Record<ErrorKey, string>>;
const ERROR_ORDER: ErrorKey[] = ["name", "company", "phone", "email", "projectType", "budget", "reference", "message", "privacyConsent"];

function validate(f: FormData): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "이름을 입력해 주세요.";
  if (!f.company.trim()) e.company = "회사명이나 브랜드명을 입력해 주세요.";
  if (!f.phone.trim()) e.phone = "연락처를 입력해 주세요.";
  else if (!PHONE_RE.test(f.phone.replace(/\s/g, ""))) e.phone = "010-1234-5678 형식으로 입력해 주세요.";
  if (!f.email.trim()) e.email = "이메일을 입력해 주세요.";
  else if (!EMAIL_RE.test(f.email)) e.email = "이메일 형식을 확인해 주세요.";
  if (!f.projectType) e.projectType = "관심 있는 제작 분야를 골라 주세요.";
  if (!f.budget) e.budget = "예상 예산을 골라 주세요.";
  if (f.reference) {
    try {
      new URL(f.reference);
    } catch {
      e.reference = "https:// 로 시작하는 링크를 입력해 주세요.";
    }
  }
  if (!f.message.trim()) e.message = "문의 내용을 입력해 주세요.";
  if (!f.privacyConsent) e.privacyConsent = "개인정보 수집 및 이용에 동의해야 문의를 보낼 수 있어요.";
  return e;
}

function focusField(key: ErrorKey) {
  const el = document.getElementById(key === "projectType" || key === "budget" ? `contact-${key}-0` : `contact-${key}`);
  if (!el) return;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

export default function ContactForm() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<ErrorKey, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [entry, setEntry] = useState("");
  const formLoadedAt = useRef(0);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    formLoadedAt.current = Date.now();
    const type = new URLSearchParams(window.location.search).get("type") ?? "";
    if (!ENTRY_NOTES[type]) return;
    // 주소의 ?type 은 서버 HTML 에 없다 — 화면이 뜬 뒤 한 번만 미리 골라 둔다
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntry(type);
    setForm((prev) => ({ ...prev, projectType: "other", budget: type === "partner" ? "undecided" : prev.budget }));
  }, []);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const next = { ...form, [name]: type === "checkbox" ? checked : value };
    setForm(next);
    // 이미 확인한 칸(또는 고르는 칸)은 고치는 즉시 다시 검사한다
    const key = name as ErrorKey;
    if (touched[key] || type === "radio") {
      setTouched((prev) => ({ ...prev, [key]: true }));
      setErrors((prev) => ({ ...prev, [key]: validate(next)[key] }));
    }
  };

  const handleBlur = (key: ErrorKey) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
    setErrors((prev) => ({ ...prev, [key]: validate(form)[key] }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "loading") return;

    const found = validate(form);
    setErrors(found);
    setTouched(Object.fromEntries(ERROR_ORDER.map((k) => [k, true])));
    const first = ERROR_ORDER.find((k) => found[k]);
    if (first) {
      focusField(first);
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, formLoadedAt: formLoadedAt.current }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "문의 접수에 실패했습니다.");
        return;
      }

      setStatus("success");
      setForm(initialForm);
    } catch {
      setStatus("error");
      setErrorMsg("네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    }
  };

  if (status === "success") {
    return (
      <div className={j.success} role="status">
        <span className={j.successMark} aria-hidden="true">✓</span>
        <h3 ref={successRef} tabIndex={-1} className={j.successTitle}>
          문의가 접수됐어요.
        </h3>
        <p className={j.successText}>성공적으로 프로젝트 문의가 전달되었습니다.</p>
        <p className={j.successNote}>
          검토 후, 24시간 이내에 회신드리겠습니다. 급한 내용은{" "}
          <a href="mailto:info@hamkkebom.com">info@hamkkebom.com</a>으로도 보내 주세요.
        </p>
        <Link href="/" className={j.btnGhost}>
          메인으로 돌아가기
        </Link>
      </div>
    );
  }

  const loading = status === "loading";
  const err = (key: ErrorKey) =>
    errors[key]
      ? { "aria-invalid": true as const, "aria-describedby": `contact-${key}-error` }
      : { "aria-invalid": false as const };
  const errorText = (key: ErrorKey) =>
    errors[key] ? (
      <p id={`contact-${key}-error`} className={j.error}>
        {errors[key]}
      </p>
    ) : null;

  const textField = (
    key: "name" | "company" | "phone" | "email",
    label: string,
    extra: { type?: string; autoComplete: string; inputMode?: "tel" | "email"; placeholder?: string },
  ) => (
    <div className={j.field}>
      <label htmlFor={`contact-${key}`} className={j.label}>
        {label} <span className={j.req} aria-hidden="true">*</span>
      </label>
      <input
        id={`contact-${key}`}
        name={key}
        type={extra.type ?? "text"}
        autoComplete={extra.autoComplete}
        inputMode={extra.inputMode}
        placeholder={extra.placeholder}
        maxLength={MAX[key]}
        required
        value={form[key]}
        onChange={handleChange}
        onBlur={() => handleBlur(key)}
        className={j.input}
        {...err(key)}
      />
      {errorText(key)}
    </div>
  );

  const choiceGroup = (key: "projectType" | "budget", legend: string, options: { value: string; label: string }[]) => (
    <fieldset className={j.fieldset} {...(errors[key] ? { "aria-describedby": `contact-${key}-error` } : {})}>
      <legend className={j.label}>
        {legend} <span className={j.req} aria-hidden="true">*</span>
        <span className={j.srOnly}>(필수)</span>
      </legend>
      <div className={j.chipGroup}>
        {options.map((opt, i) => (
          <label key={opt.value} className={j.chipOption}>
            <input
              id={`contact-${key}-${i}`}
              type="radio"
              name={key}
              value={opt.value}
              checked={form[key] === opt.value}
              onChange={handleChange}
              required
              className={j.visuallyHidden}
              {...(errors[key] ? { "aria-invalid": true as const } : {})}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
      {errorText(key)}
    </fieldset>
  );

  return (
    <form className={j.form} onSubmit={handleSubmit} noValidate aria-busy={loading}>
      <p className={j.formNote}>
        <span className={j.req} aria-hidden="true">*</span> 표시는 필수 항목입니다.
      </p>

      {entry && (
        <p className={styles.entryNote} role="note">
          {ENTRY_NOTES[entry]}
        </p>
      )}

      {/* 봇 방지용 칸 — 사람에게는 보이지 않는다 */}
      <div className={j.honeypot} aria-hidden="true">
        <label htmlFor="contact-honeypot">비워 두세요</label>
        <input
          id="contact-honeypot"
          type="text"
          name="honeypot"
          value={form.honeypot}
          onChange={handleChange}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className={j.fieldRow}>
        {textField("name", "이름 / 직급", { autoComplete: "name" })}
        {textField("company", "회사명 / 브랜드명", { autoComplete: "organization" })}
      </div>
      <div className={j.fieldRow}>
        {textField("phone", "연락처", { type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "010-1234-5678" })}
        {textField("email", "이메일", { type: "email", autoComplete: "email", inputMode: "email", placeholder: "name@company.com" })}
      </div>

      {choiceGroup("projectType", "관심 있는 제작 분야", PROJECT_TYPES)}
      {choiceGroup("budget", "예상 가용 예산", BUDGETS)}

      <div className={j.fieldRow}>
        <div className={j.field}>
          <label htmlFor="contact-deadline" className={j.label}>
            희망 납품일 <span className={j.optional}>선택</span>
          </label>
          <input
            id="contact-deadline"
            name="deadline"
            type="date"
            value={form.deadline}
            onChange={handleChange}
            className={`${j.input} ${styles.date}`}
          />
        </div>
        <div className={j.field}>
          <label htmlFor="contact-reference" className={j.label}>
            레퍼런스 링크 <span className={j.optional}>선택</span>
          </label>
          <input
            id="contact-reference"
            name="reference"
            type="url"
            inputMode="url"
            placeholder="https://"
            maxLength={MAX.reference}
            value={form.reference}
            onChange={handleChange}
            onBlur={() => handleBlur("reference")}
            className={j.input}
            {...(errors.reference
              ? err("reference")
              : { "aria-invalid": false as const, "aria-describedby": "contact-reference-hint" })}
          />
          <p id="contact-reference-hint" className={j.hint}>
            원하시는 느낌의 영상·사이트 주소를 붙여 주세요.
          </p>
          {errorText("reference")}
        </div>
      </div>

      <div className={j.field}>
        <label htmlFor="contact-message" className={j.label}>
          문의 내용 <span className={j.req} aria-hidden="true">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          maxLength={MAX.message}
          required
          placeholder="만들고 싶은 것, 목적, 일정 등 기타 상세 문의 내용을 편하게 적어 주세요."
          value={form.message}
          onChange={handleChange}
          onBlur={() => handleBlur("message")}
          className={j.textarea}
          {...err("message")}
        />
        {errorText("message")}
      </div>

      <div className={j.consent}>
        <div className={j.consentBox}>
          <p className={j.consentTitle}>개인정보 수집·이용 안내</p>
          <dl className={j.consentList}>
            <div>
              <dt>수집 항목</dt>
              <dd>이름·직급, 회사명, 연락처, 이메일, 문의 내용</dd>
            </div>
            <div>
              <dt>이용 목적</dt>
              <dd>프로젝트 상담</dd>
            </div>
            <div>
              <dt>보유 기간</dt>
              <dd>상담 완료 후 파기</dd>
            </div>
          </dl>
          <p className={j.consentNote}>
            수집된 정보는 프로젝트 상담 목적으로만 사용되며, 상담 완료 후 파기됩니다.
          </p>
        </div>

        <label className={j.check}>
          <input
            id="contact-privacyConsent"
            type="checkbox"
            name="privacyConsent"
            checked={form.privacyConsent}
            onChange={handleChange}
            onBlur={() => handleBlur("privacyConsent")}
            required
            {...err("privacyConsent")}
          />
          <span>
            개인정보 수집 및 이용에 동의합니다. <span className={j.req}>(필수)</span>
          </span>
        </label>
        {errorText("privacyConsent")}
      </div>

      <div aria-live="assertive" className={j.serverErrorSlot}>
        {status === "error" && errorMsg ? (
          <p className={j.serverError} role="alert">
            {errorMsg}
          </p>
        ) : null}
      </div>

      <button type="submit" className={j.submit} disabled={loading}>
        {loading ? "문의 접수 중…" : "문의 접수하기"}
      </button>
    </form>
  );
}
