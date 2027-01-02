import { notFound } from "next/navigation";
import Image from "next/image";
import { getProjects, slugs, type Lang } from "@/data/portfolio";
import Frame from "@/components/portfolio/Frame";
import { Evidence } from "@/components/portfolio/Index";
type Props = { params: Promise<{ lang: Lang; slug: string }> };
export const generateStaticParams = () => slugs.map((slug) => ({ slug }));
async function data({ params }: Props) {
  const { lang, slug } = await params;
  const p = getProjects(lang).find((x) => x.slug === slug);
  if (!p) notFound();
  return { lang, p, path: "/projects/" + slug };
}
export async function generateMetadata(props: Props) {
  const { p, lang, path } = await data(props);
  return {
    title: p.title,
    description: p.description,
    alternates: {
      canonical: "/" + lang + path,
      languages: { id: "/id" + path, en: "/en" + path },
    },
  };
}
export default async function Detail(props: Props) {
  const { lang, p, path } = await data(props),
    id = lang === "id";
  return (
    <Frame lang={lang} path={path}>
      <article className="block study">
        <a href={"/" + lang + "#projects"} data-back>
          {id ? "Semua proyek" : "All projects"}
        </a>
        <h1>{p.title}</h1>
        <small>{p.context}</small>
        <div className="split">
          <Image
            unoptimized
            width={960}
            height={620}
            src={p.image}
            alt={p.name}
            priority
          />
          <div>
            <p>{p.description}</p>
            <h3>{id ? "Kontribusi saya" : "My contribution"}</h3>
            <p>{p.contribution}</p>
            <small>{p.tech}</small>
            <Evidence lang={lang} p={p} />
            <a
              className="pill accent"
              href={"/" + lang + "?project=" + p.slug + "#contact"}
            >
              {id ? "Bahas proyek ini" : "Discuss this project"}
            </a>
          </div>
        </div>
      </article>
    </Frame>
  );
}
