"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  filters,
  type Filter,
  type Lang,
  type Project,
} from "@/data/portfolio";

export function Evidence({ p, lang }: { p: Project; lang: Lang }) {
  const id = lang === "id";
  return (
    <div className="actions evidence">
      {p.app && <a href={p.app}>App Store</a>}
      {p.repo && (
        <a href={p.repo}>
          {p.slug === "vocintern"
            ? id
              ? "GitHub tim"
              : "Team GitHub"
            : "GitHub"}
        </a>
      )}
      {p.site && (
        <a href={p.site}>{p.slug === "petner" ? "TestFlight" : "Sketch"}</a>
      )}
    </div>
  );
}

export default function Index({
  lang,
  projects,
  initial = "all",
  standalone = false,
}: {
  lang: Lang;
  projects: Project[];
  initial?: Filter;
  standalone?: boolean;
}) {
  const id = lang === "id";
  const [filter, setFilter] = useState<Filter>(initial);
  const [selected, select] = useState<string | null>(
    projects.find((p) => initial === "all" || p.tags.includes(initial))?.slug ??
      null,
  );
  const [large, setLarge] = useState<Project | null>(null);
  useEffect(() => {
    if (standalone) return;
    const focus = new URLSearchParams(location.search).get("focus");
    const next = filters.find((f) => f === focus);
    if (next) {
      const sync = () => {
        setFilter(next);
        select(
          projects.find((p) => next === "all" || p.tags.includes(next))?.slug ??
            null,
        );
      };
      sync();
    }
  }, [projects, standalone]);
  const zoom = useRef<HTMLDialogElement>(null);
  const names = {
    all: id ? "Semua" : "All",
    ios: "iOS",
    web: "Web",
    ml: "Machine learning",
    ux: "UI/UX",
  };
  const visible = projects.filter(
    (p) => filter === "all" || p.tags.includes(filter),
  );
  const base = "/" + lang + "/projects";
  const title = id ? "Proyek" : "Projects";
  const detail = (p: Project) => (
    <article aria-label={p.name} key={p.slug}>
      <button
        className="project-image"
        aria-label={(id ? "Perbesar " : "Enlarge ") + p.name}
        onClick={() => {
          setLarge(p);
          zoom.current?.showModal();
        }}
      >
        <Image
          unoptimized
          width={920}
          height={520}
          src={p.image}
          alt={p.title}
        />
      </button>
      <h3>{p.name}</h3>
      <small>{p.tech}</small>
      <p>{p.description}</p>
      <p>
        <strong>{id ? "Kontribusi saya" : "My contribution"}</strong> ·{" "}
        {p.contribution}
      </p>
      <div className="project-actions">
        <a
          data-study={!standalone ? true : undefined}
          href={
            base + "/" + p.slug + (filter === "all" ? "" : "?focus=" + filter)
          }
        >
          {id ? "Baca studi kasus" : "Read case study"}
        </a>
        <a href={"/" + lang + "?project=" + p.slug + "#contact"}>
          {id ? "Bahas proyek ini" : "Discuss this project"}
        </a>
      </div>
    </article>
  );
  return (
    <section className="block" id="projects">
      <div className="heading">
        {standalone ? <h1>{title}</h1> : <h2>{title}</h2>}
        <div className="actions filters">
          {filters.map((f) => (
            <a
              key={f}
              className={"pill " + (f === filter ? "primary" : "")}
              aria-current={f === filter ? "true" : undefined}
              href={base + (f === "all" ? "" : "?focus=" + f)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                setFilter(f);
                select(
                  projects.find((p) => f === "all" || p.tags.includes(f))
                    ?.slug ?? null,
                );
                const url = new URL(location.href);
                if (f === "all") url.searchParams.delete("focus");
                else url.searchParams.set("focus", f);
                if (!standalone) url.hash = "projects";
                history.replaceState(null, "", url);
              }}
            >
              {names[f]} (
              {projects.filter((p) => f === "all" || p.tags.includes(f)).length}
              )
            </a>
          ))}
        </div>
      </div>
      <div id="project-index">
        <div id="project-names">
          {visible.map((p) => (
            <div key={p.slug}>
              <a
                className="project-choice"
                href={base + "/" + p.slug}
                aria-expanded={p.slug === selected}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  const row = e.currentTarget;
                  select(
                    p.slug === selected &&
                      matchMedia("(max-width:900px)").matches
                      ? null
                      : p.slug,
                  );
                  requestAnimationFrame(() => {
                    if (row.getBoundingClientRect().top < 68)
                      row.scrollIntoView({ behavior: "instant" });
                  });
                }}
              >
                <span className="ordinal">
                  {String(projects.indexOf(p) + 1).padStart(2, "0")}
                </span>
                <span>{p.name}</span>
                <span className="marker" />
              </a>
              {selected === p.slug && (
                <div className="inline-detail">{detail(p)}</div>
              )}
            </div>
          ))}
        </div>
        <div id="project-content">
          {detail(visible.find((p) => p.slug === selected) ?? visible[0])}
        </div>
      </div>
      <dialog
        ref={zoom}
        id="image-zoom"
        aria-label={title}
        onClick={() => zoom.current?.close()}
      >
        <button>{id ? "Tutup" : "Close"}</button>
        {large && (
          <Image
            unoptimized
            width={1200}
            height={800}
            src={large.image}
            alt={large.title}
          />
        )}
      </dialog>
    </section>
  );
}
