"use client";
import { useEffect, useRef } from "react";
import type { Lang, Project } from "@/data/portfolio";
import Image from "next/image";

export default function Workspace({
  lang,
  projects,
}: {
  lang: Lang;
  projects: Project[];
}) {
  const id = lang === "id";
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const track = root.current!;
    const controller = new AbortController();
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (
      connection?.saveData ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let initialHash = location.hash;
    const observer = new IntersectionObserver(([entry]) => {
      if (
        !entry.isIntersecting ||
        (initialHash && initialHash !== "#overview" && window.scrollY < 2)
      )
        return;
      observer.disconnect();
      window.removeEventListener("scroll", wake);
      const canvas = track.querySelector("canvas");
      if (
        !canvas?.getContext("webgl2", {
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        })
      )
        return;
      canvas.addEventListener("webglcontextlost", () => controller.abort(), {
        once: true,
        signal: controller.signal,
      });
      import("./scene")
        .then(({ mount }) => {
          if (controller.signal.aborted) return;
          return mount(track, controller.signal, projects, lang);
        })
        .catch(() => controller.abort());
    });
    observer.observe(track);
    const wake = () => {
      if (!window.scrollY) {
        initialHash = "";
        observer.unobserve(track);
        observer.observe(track);
      }
    };
    window.addEventListener("scroll", wake, {
      passive: true,
      signal: controller.signal,
    });
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [lang, projects]);
  return (
    <div ref={root} id="track">
      <section id="overview" className="blueprint">
        <div id="layout">
          <div id="identity">
            <h1>Fakhri Djamaris</h1>
            <p>Software Developer</p>
          </div>
          <div id="stage">
            <Image
              src="/workspace/poster.webp"
              unoptimized
              width={716}
              height={562}
              id="poster"
              alt={
                id
                  ? "Meja kerja dengan laptop, iPhone, prisma dan kopi"
                  : "Workspace with a laptop, iPhone, prism and coffee"
              }
              priority
            />
            <canvas id="desk" aria-hidden="true" />
            <div id="hint" hidden />
            <div id="objects">
              {[
                ["Laptop", "Web & data", "web"],
                ["Phone", "iOS", "ios"],
                ["MLPrism", "Machine learning", "ml"],
              ].map(([target, label, filter]) => (
                <a
                  key={target}
                  data-target={target}
                  href={"/" + lang + "/projects?focus=" + filter}
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
          <div id="intro">
            <p>
              {id
                ? "Saya mengembangkan aplikasi iOS dan web, serta melatih model machine learning yang dapat digunakan langsung di perangkat pengguna."
                : "I build iOS and web apps and train machine learning models that run directly on people’s devices."}
            </p>
            <div className="actions">
              <a className="pill accent" href="#experience">
                {id ? "Lihat pengalaman" : "Experience"}
              </a>
              <a className="pill" href="#projects">
                {id ? "Jelajahi proyek" : "Explore projects"}
              </a>
            </div>
          </div>
          <div id="focusPanel" hidden>
            <button id="backDesk">
              {id ? "Kembali ke meja" : "Back to desk"}
            </button>
            <div aria-live="polite" id="info" />
            <div id="controls">
              <button id="prev">{id ? "Sebelumnya" : "Previous"}</button>
              <button id="next">{id ? "Berikutnya" : "Next"}</button>
            </div>
            <a id="caseLink" href="#projects">
              {id ? "Baca studi kasus" : "Read case study"}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
