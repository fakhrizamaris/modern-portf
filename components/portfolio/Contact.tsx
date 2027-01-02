"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import { validateContact } from "@/lib/contact";
import type { Lang } from "@/data/portfolio";

export default function Contact({
  lang,
  titles,
}: {
  lang: Lang;
  titles: Record<string, string>;
}) {
  const id = lang === "id";
  const form = useRef<HTMLFormElement>(null);
  const pending = useRef(false);
  const [state, setState] = useState("");
  const [seconds, setSeconds] = useState(0);
  const busy = state === "sending";
  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  useEffect(() => {
    function discuss(event: MouseEvent) {
      if (
        !(event.target instanceof Element) ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>(
        'a[href$="#contact"]',
      );
      if (!link || link.pathname !== location.pathname) return;
      event.preventDefault();
      const target = new URL(location.href);
      target.hash = "contact";
      const project = new URL(link.href).searchParams.get("project");
      if (project) target.searchParams.set("project", project);
      else target.searchParams.delete("project");
      history.pushState(null, "", target);
      document.getElementById("contact")?.scrollIntoView();
      focusContact();
    }
    function focusContact() {
      if (location.hash !== "#contact") return;
      const node = form.current;
      if (!node) return;
      const message = node.elements.namedItem("message") as HTMLTextAreaElement;
      const slug = new URLSearchParams(location.search).get("project") || "";
      const title = Object.hasOwn(titles, slug) ? titles[slug] : null;
      if (title && !message.value.trim())
        message.value = id
          ? "Halo Fakhri, saya ingin membahas proyek " + title + ". "
          : "Hi Fakhri, I would like to discuss " + title + ". ";
      const field = title ? message : node.querySelector("input");
      field?.focus({ preventScroll: true });
      if (matchMedia("(max-width: 760px)").matches)
        node.scrollIntoView({ block: "start" });
    }
    focusContact();
    document.addEventListener("click", discuss);
    window.addEventListener("hashchange", focusContact);
    return () => {
      window.removeEventListener("hashchange", focusContact);
      document.removeEventListener("click", discuss);
    };
  }, [id, titles]);
  const messages: Record<string, string> = {
    name: id
      ? "Masukkan nama, maksimal 80 karakter."
      : "Enter your name, up to 80 characters.",
    email: id ? "Periksa alamat email kamu." : "Check your email address.",
    message: id
      ? "Isi pesan hingga 3.000 karakter."
      : "Write a message of up to 3,000 characters.",
    sending: id ? "Mengirim…" : "Sending…",
    sent: id
      ? "Pesan diterima untuk dikirim."
      : "Your message was accepted for delivery.",
    unknown: id
      ? "Status pengiriman belum diketahui. Mengirim ulang bisa membuat pesan ganda."
      : "Delivery status is unknown. Retrying may send a duplicate.",
    failed: id
      ? "Pesan belum terkirim. Isian tetap tersimpan di halaman ini."
      : "Message not sent. Your draft is still here.",
    limit: id
      ? "Terlalu banyak percobaan. Coba lagi dalam " + seconds + " detik."
      : "Too many attempts. Try again in " + seconds + " seconds.",
  };
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending.current || seconds) return;
    const node = e.currentTarget;
    const data = Object.fromEntries(new FormData(node));
    const error = validateContact(data);
    if (error) {
      setState(messages[error] ? error : "failed");
      (node.elements.namedItem(error) as HTMLElement | null)?.focus();
      return;
    }
    pending.current = true;
    setState("sending");
    try {
      const result = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(25000),
      });
      const json = await result.json();
      if (result.status === 200 && json.success === true) {
        node.reset();
        setState("sent");
      } else if (result.status === 429) {
        setSeconds(Number(result.headers.get("retry-after")) || 60);
        setState("limit");
      } else
        setState(
          ["unknown", "name", "email", "message"].includes(json.code)
            ? json.code
            : "failed",
        );
    } catch {
      setState("unknown");
    } finally {
      pending.current = false;
    }
  }
  return (
    <form
      method="post"
      action="/api/contact"
      ref={form}
      onSubmit={submit}
      className="mail"
      aria-busy={busy}
    >
      <label>
        {id ? "Nama" : "Name"}
        <input
          name="name"
          required
          maxLength={80}
          autoComplete="name"
          readOnly={busy}
          placeholder={id ? "Nama lengkap kamu" : "Full name"}
        />
      </label>
      <label>
        {id ? "Email kamu" : "Your email"}
        <input
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          readOnly={busy}
          placeholder="name@example.com"
        />
      </label>
      <label>
        {id ? "Pesan" : "Message"}
        <textarea
          name="message"
          rows={5}
          required
          maxLength={3000}
          readOnly={busy}
          placeholder={
            id
              ? "Ceritakan peluang kerja atau proyek yang ingin kamu bahas."
              : "Tell me about the role or project you have in mind."
          }
        />
      </label>
      <input
        name="website"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        className="trap"
      />
      <div role="status">
        {state === "limit" && !seconds ? "" : messages[state]}
      </div>
      <button className="pill primary" disabled={busy || seconds > 0}>
        {busy
          ? messages.sending
          : state && state !== "sent"
            ? id
              ? "Coba lagi"
              : "Retry"
            : id
              ? "Kirim pesan"
              : "Send message"}
      </button>
    </form>
  );
}
