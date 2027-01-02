import { notFound } from "next/navigation";
import { languages, type Lang } from "@/data/portfolio";
import Navigation from "@/components/portfolio/Navigation";
type Props = { params: Promise<{ lang: string }> };
export const generateStaticParams = () => languages.map((lang) => ({ lang }));
export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return {
    alternates: { canonical: "/" + lang, languages: { id: "/id", en: "/en" } },
    description:
      lang === "id"
        ? "Fakhri Djamaris, Software Developer di Medan. Proyek iOS, machine learning dan web, pengalaman, CV dan kontak."
        : "Fakhri Djamaris, software developer in Medan. Explore iOS, machine learning and web projects, experience, CV and contact.",
  };
}
export default async function Layout({
  children,
  params,
}: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!languages.includes(lang as Lang)) notFound();
  return (
    <>
      <Navigation lang={lang} />
      {children}
    </>
  );
}
