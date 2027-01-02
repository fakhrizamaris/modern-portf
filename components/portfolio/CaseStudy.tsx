"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang, Project } from "@/data/portfolio";
import { Evidence } from "./Index";

export default function CaseStudy({
  lang,
  projects,
}: {
  lang: Lang;
  projects: Project[];
}) {
  const [item, select] = useState<Project | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const id = lang === "id";
  useEffect(() => {
    function show(e: MouseEvent) {
      if (
        !(e.target instanceof Element) ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const link = e.target.closest<HTMLAnchorElement>(
        "#caseLink,a[data-study]",
      );
      if (!link) return;
      const project = projects.find(
        (p) => link.pathname === "/" + lang + "/projects/" + p.slug,
      );
      if (!project) return;
      e.preventDefault();
      select(project);
      ref.current?.showModal();
    }
    document.addEventListener("click", show);
    return () => document.removeEventListener("click", show);
  }, [lang, projects]);
  return (
    <dialog
      ref={ref}
      className="study-dialog"
      aria-labelledby="study-title"
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      <div>
        <button
          className="close"
          aria-label={id ? "Tutup" : "Close"}
          onClick={() => ref.current?.close()}
        >
          Esc
        </button>
        {item && (
          <>
            <small>{item.context}</small>
            <h2 id="study-title">{item.name}</h2>
            <p>{item.description}</p>
            <h3>{id ? "Kontribusi saya" : "My contribution"}</h3>
            <p>{item.contribution}</p>
            <small>{item.tech}</small>
            <Evidence lang={lang} p={item} />
            <div className="actions">
              <a href={"/" + lang + "/projects/" + item.slug} className="pill">
                {id ? "Halaman proyek" : "Project page"}
              </a>
              <a
                className="pill accent"
                href={"/" + lang + "?project=" + item.slug + "#contact"}
                onClick={() => ref.current?.close()}
              >
                {id ? "Bahas proyek ini" : "Discuss project"}
              </a>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
