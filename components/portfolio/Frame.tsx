import Image from "next/image";
import type { Lang } from "@/data/portfolio";
import type { ReactNode } from "react";
function Portrait() {
  return (
    <Image
      className="portrait"
      src="/images/hero-profile.webp"
      alt="Fakhri Djamaris"
      width={96}
      height={96}
      unoptimized
    />
  );
}
export function CV({ lang }: { lang: Lang }) {
  return (
    <a className="pill cv" target="_blank" rel="noopener" href="/cv">
      {lang === "id" ? "Lihat CV" : "View CV"}
    </a>
  );
}
export default function Frame({
  lang,
  children,
  path = "",
  query = "",
}: {
  lang: Lang;
  children: ReactNode;
  path?: string;
  query?: string;
}) {
  const id = lang === "id",
    home = path ? "/" + lang : "";
  const sections = [
    ["experience", id ? "Pengalaman" : "Experience"],
    ["projects", id ? "Proyek" : "Projects"],
    ["background", id ? "Pendidikan" : "Education"],
    ["contact", id ? "Kontak" : "Contact"],
  ];
  const nav = sections.map(([key, label]) => (
    <a key={key} href={home + "#" + key}>
      {label}
    </a>
  ));
  return (
    <div className="shell" lang={lang}>
      <aside>
        <a className="brand" href={"/" + lang}>
          <Portrait />
          FAKHRI DJAMARIS
        </a>
        <nav>
          <a href={home + "#overview"}>{id ? "Pembuka" : "Overview"}</a>
          {nav}
        </nav>
        <span>Medan, Indonesia</span>
      </aside>
      <div className="content">
        <header>
          <a className="wordmark" href={"/" + lang}>
            <Portrait />
            <span className="person-name">
              Fakhri <span>Djamaris</span>
            </span>
          </a>
          <div className="actions">
            <div className="langs">
              {["id", "en"].map((code) => (
                <a
                  data-lang={code}
                  aria-current={code === lang ? "page" : undefined}
                  key={code}
                  href={"/" + code + path + query}
                >
                  {code.toUpperCase()}
                </a>
              ))}
            </div>
            <CV lang={lang} />
            <a className="pill primary" href={home + "#contact"}>
              {id ? "Kirim pesan" : "Send message"}
            </a>
          </div>
        </header>
        <nav className="mobile-nav" aria-label="Sections">
          {nav}
        </nav>
        <main>{children}</main>
        <footer>
          <span>© {new Date().getFullYear()} Fakhri Djamaris</span>
          <div className="actions">
            <a href="https://github.com/fakhrizamaris">GitHub</a>
            <a href="https://linkedin.com/in/fakhri-djamaris">LinkedIn</a>
            <a href="/cv/download" download>
              {id ? "Unduh CV" : "Download CV"}
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
