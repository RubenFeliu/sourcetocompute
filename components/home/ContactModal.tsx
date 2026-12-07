"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Send, X } from "lucide-react";

const INBOX = "ruben@sourcetocompute.com";
const ENDPOINT = `https://formsubmit.co/ajax/${INBOX}`;
const NTFY = "https://ntfy.sh/s2c-visits-f78d862f37fb";
// Paste a free Web3Forms access key here to make it the delivery provider.
const W3F_KEY = "";

type Ctx = { open: (subject?: string) => void };
const ContactCtx = createContext<Ctx>({ open: () => {} });
export const useContact = () => useContext(ContactCtx);

type State = "idle" | "sending" | "sent" | "error";

export function ContactProvider({ children }: { children: React.ReactNode }) {
  const [shown, setShown] = useState(false);
  const [subject, setSubject] = useState("");
  const [state, setState] = useState<State>("idle");
  const [copied, setCopied] = useState(false);
  const [mailto, setMailto] = useState(`mailto:${INBOX}`);
  const first = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const open = useCallback((s?: string) => {
    opener.current = document.activeElement as HTMLElement | null;
    setSubject(s ?? "");
    setState("idle");
    setShown(true);
  }, []);
  const close = useCallback(() => {
    setShown(false);
    opener.current?.focus?.();
  }, []);

  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const id = setTimeout(() => first.current?.focus(), 60);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; clearTimeout(id); };
  }, [shown, close]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("_honey")) { setState("sent"); return; } // bot trap
    setState("sending");
    const v = (k: string) => String(f.get(k) || "").trim();
    const subj = v("subject") || "Website inquiry";
    const fields = { name: v("name"), company: v("company") || "—", email: v("email"), phone: v("phone"), subject: subj, message: v("message") || "—" };
    // kept so the fallback can hand the same details to the visitor's own email app
    setMailto(`mailto:${INBOX}?subject=${encodeURIComponent("S2C website · " + subj)}&body=${encodeURIComponent(
      `Name: ${fields.name}\nCompany: ${fields.company}\nEmail: ${fields.email}\nPhone: ${fields.phone}\n\n${fields.message}`)}`);
    const post = (url: string, body: Record<string, string>) =>
      fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) })
        .then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok || String(j.success) === "false") throw new Error("send failed"); });
    const ping = (text: string) => fetch(NTFY, { method: "POST", headers: { Title: "S2C contact form", Tags: "envelope" }, body: text }).catch(() => {});
    try {
      if (W3F_KEY) await post("https://api.web3forms.com/submit", { ...fields, access_key: W3F_KEY, from_name: "S2C website", subject: `S2C website · ${subj}` });
      else await post(ENDPOINT, { _subject: `S2C website · ${subj}`, _template: "table", _captcha: "false", ...fields });
      ping(`New request: ${subj}. Check your inbox.`); // no personal data on the phone ping
      setState("sent");
    } catch {
      ping(`A visitor tried to send "${subj}" but delivery failed. They were offered email instead.`);
      setState("error");
    }
  }

  const field = "w-full rounded-md border border-ink-600 bg-ink-950 px-3.5 py-2.5 text-[15px] text-steel-100 placeholder:text-ink-500 transition focus:border-cyanx-500 focus:outline-none focus:ring-1 focus:ring-cyanx-500";
  const label = "mb-1.5 block font-mono text-[10px] uppercase tracking-wider2 text-steel-400";

  return (
    <ContactCtx.Provider value={{ open }}>
      {children}
      <AnimatePresence>
        {shown && (
          <motion.div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" onClick={close} aria-hidden />
            <motion.div role="dialog" aria-modal="true" aria-labelledby="contact-title"
              initial={{ y: 28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.2, 0.7, 0.1, 1] }}
              className="relative max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-t-xl border border-ink-600 bg-ink-900 shadow-[0_40px_120px_-30px_rgba(34,211,238,0.35)] sm:rounded-xl">
              <div className="flex items-center justify-between border-b border-ink-700 px-5 py-3.5">
                <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider2 text-steel-200">
                  <span className="h-2 w-2 rounded-full bg-cyanx-500 shadow-[0_0_10px_#22d3ee]" /> Line open · S2C
                </p>
                <button onClick={close} aria-label="Close" className="rounded p-1 text-steel-400 transition hover:text-steel-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyanx-500">
                  <X size={18} />
                </button>
              </div>

              {state === "sent" ? (
                <div className="px-5 py-12 text-center sm:px-8">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-greenx/15 text-greenx"><Check size={24} /></span>
                  <h3 id="contact-title" className="mt-5 font-display text-3xl font-semibold tracking-tight text-steel-100">Request sent.</h3>
                  <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-steel-400">
                    It&apos;s in our inbox. We&apos;ll reply to the email you gave us, usually within one business day.
                  </p>
                  <button onClick={close} className="btn-ghost mt-7">Close</button>
                </div>
              ) : (
                <form onSubmit={submit} className="px-5 pb-6 pt-5 sm:px-8">
                  <h3 id="contact-title" className="font-display text-3xl font-semibold tracking-tight text-steel-100">Tell us what you run.</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-steel-400">A person reads every request. No mailing lists.</p>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={label} htmlFor="c-name">Name</label>
                      <input ref={first} id="c-name" name="name" required autoComplete="name" className={field} />
                    </div>
                    <div>
                      <label className={label} htmlFor="c-company">Company <span className="normal-case tracking-normal text-ink-500">(optional)</span></label>
                      <input id="c-company" name="company" autoComplete="organization" className={field} />
                    </div>
                    <div>
                      <label className={label} htmlFor="c-email">Email</label>
                      <input id="c-email" name="email" type="email" required autoComplete="email" className={field} />
                    </div>
                    <div>
                      <label className={label} htmlFor="c-phone">Phone</label>
                      <input id="c-phone" name="phone" type="tel" required autoComplete="tel" className={field} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={label} htmlFor="c-subject">Subject</label>
                      <input id="c-subject" name="subject" required defaultValue={subject} key={subject} className={field} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={label} htmlFor="c-msg">Message <span className="normal-case tracking-normal text-ink-500">(optional)</span></label>
                      <textarea id="c-msg" name="message" rows={4} className={`${field} resize-y`}
                        placeholder="Your platform, the feeders or campus in scope, and your timeline." />
                    </div>
                    <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                  </div>

                  {state === "error" && (
                    <div className="mt-4 rounded-md border border-amberx/40 bg-amberx/10 px-4 py-3 text-[14px] leading-relaxed text-steel-200" role="alert">
                      The form couldn&apos;t send right now. Your details are ready to go by email instead:{" "}
                      <a href={mailto} className="font-medium text-cyanx-500 underline underline-offset-2 hover:text-cyanx-400">open my email app</a>
                      , or write to <span className="font-medium text-steel-100">{INBOX}</span>
                      <button type="button" onClick={() => { navigator.clipboard?.writeText(INBOX); setCopied(true); }}
                        className="ml-2 inline-flex items-center gap-1 text-cyanx-500 hover:text-cyanx-400">
                        <Copy size={13} /> {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[12px] text-steel-400">Or write to {INBOX}</p>
                    <button type="submit" disabled={state === "sending"} className="btn-primary disabled:opacity-60">
                      <Send size={15} /> {state === "sending" ? "Sending…" : "Send request"}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ContactCtx.Provider>
  );
}

/** Button that opens the contact form with a preset subject. */
export function ContactButton({
  subject, children, className = "btn-primary",
}: {
  subject?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { open } = useContact();
  return (
    <button type="button" onClick={() => open(subject)} className={className}>
      {children}
    </button>
  );
}
