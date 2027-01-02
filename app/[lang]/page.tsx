import CaseStudy from "@/components/portfolio/CaseStudy";
import Workspace from "@/components/portfolio/Workspace";
import Contact from "@/components/portfolio/Contact";
import Experience from "@/components/portfolio/Experience";
import Frame, { CV } from "@/components/portfolio/Frame";
import Index from "@/components/portfolio/Index";
import { getProjects, type Lang } from "@/data/portfolio";
import certificates from "@/data/certificates.json";
export default async function Home({
  params,
}: {
  params: Promise<{ lang: Lang }>;
}) {
  const { lang } = await params;
  const id = lang === "id",
    projects = getProjects(lang);
  const titles = Object.fromEntries(projects.map((p) => [p.slug, p.name]));
  return (
    <Frame lang={lang}>
      <Workspace lang={lang} projects={projects} />
      <Experience lang={lang} titles={titles} />
      <Index lang={lang} projects={projects} />
      <section className="block" id="background">
        <h2 id="education">
          {id ? "Pendidikan dan sertifikasi" : "Education and certifications"}
        </h2>
        <div className="split">
          <div>
            <h3>Universitas Sumatera Utara</h3>
            <p>
              {id
                ? "D3 Teknik Informatika · IPK 3,86/4,00"
                : "Associate Degree in Informatics Engineering · GPA 3.86/4.00"}
            </p>
            <small>{id ? "Agu" : "Aug"} 2022 – Jul 2025</small>
            <p>
              <a href={"/" + lang + "/projects/chessrecs"}>
                {id ? "Tugas akhir" : "Final project"} · ChessRecs
              </a>
            </p>
          </div>
          <div>
            {certificates.map((c) => (
              <a className="cert" key={c.title} href={c.link}>
                {c.title}
                <small>
                  {c.issuer} · {c.date}
                </small>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="block split" id="contact">
        <div>
          <h2>{id ? "Yuk, ngobrol!" : "Get in touch"}</h2>
          <p>
            {id
              ? "Lagi cari developer untuk tim kamu atau ingin tahu lebih banyak soal salah satu proyek saya? Kirim pesan di sini, ya."
              : "Have a role, a project idea or a question about my work?"}
          </p>
          <div className="actions">
            <CV lang={lang} />
            <a className="pill" download href="/cv/download">
              {id ? "Unduh CV" : "Download CV"}
            </a>
          </div>
        </div>
        <Contact lang={lang} titles={titles} />
      </section>
      <CaseStudy lang={lang} projects={projects} />
    </Frame>
  );
}
