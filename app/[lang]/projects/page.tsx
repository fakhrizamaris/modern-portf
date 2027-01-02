import { getProjects, filters, type Lang, type Filter } from "@/data/portfolio";
import Frame from "@/components/portfolio/Frame";
import Index from "@/components/portfolio/Index";
export default async function Projects({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ focus?: string }>;
}) {
  const { lang } = await params;
  const { focus } = await searchParams;
  const initial = filters.find((f) => f === focus) ?? ("all" as Filter);
  return (
    <Frame lang={lang} path="/projects" query={"?focus=" + initial}>
      <Index
        lang={lang}
        projects={getProjects(lang)}
        initial={initial}
        standalone
      />
    </Frame>
  );
}
