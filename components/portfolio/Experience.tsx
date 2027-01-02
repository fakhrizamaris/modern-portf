"use client";
import { useState } from "react";
import { experiences, type Lang } from "@/data/portfolio";
export default function Experience({
  lang,
  titles,
}: {
  lang: Lang;
  titles: Record<string, string>;
}) {
  const [active, set] = useState(0);
  const id = lang === "id";
  const entries = experiences(lang);
  const current = entries[active];
  return (
    <section className="block" id="experience">
      <div className="heading">
        <h2>{id ? "Pengalaman" : "Experience"}</h2>
        <p>
          {id
            ? "Pilih peran untuk melihat kontribusi saya."
            : "Select a role to see my contributions."}
        </p>
      </div>
      <div className="exp-list">
        <div>
          {entries.map((entry, i) => (
            <article key={entry.org}>
              <button onClick={() => set(i)} aria-pressed={active === i}>
                <span>{entry.org}</span>
                <small>{entry.date}</small>
              </button>
              <strong>{entry.role}</strong>
              <p>{entry.intro}</p>
              <p className="mobile-copy">{entry.details}</p>
              <div className="actions">
                {entry.projects.map((slug) => (
                  <a
                    data-study
                    key={slug}
                    href={"/" + lang + "/projects/" + slug}
                  >
                    {titles[slug]}
                  </a>
                ))}
                {i === 0 && (
                  <a href={"/" + lang + "/projects?focus=web"}>
                    {id ? "Lihat proyek web" : "View web projects"}
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
        <div className="exp-panel" aria-live="polite">
          <strong>{current.org}</strong>
          <p>{current.date}</p>
          <div className="skills">
            {current.skills.map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
          <p>{current.details}</p>
          <a href="#contact">
            {id ? "Bahas pengalaman ini" : "Discuss this experience"}
          </a>
        </div>
      </div>
    </section>
  );
}
