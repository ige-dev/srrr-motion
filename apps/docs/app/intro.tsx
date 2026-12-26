import Link from "./doc-link";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { href, translate, type Language } from "./language";
import { getPages, type Slug } from "./routes";

export function Intro({
  slug,
  lang,
  title,
  description,
}: {
  slug: Slug;
  lang: Language;
  title?: string;
  description: string;
}) {
  const pages = getPages(lang);
  const page = pages.find((p) => p.slug === slug)!;
  const group = pages.find((p) => p.group === page.group)!;
  return (
    <div className="intro">
      <div className="crumb">
        <Link href={href(lang, group.slug)}>{page.group}</Link>
        <ChevronRight size={13} />
        <span>{page.title}</span>
      </div>
      <h1>{title ?? page.title}</h1>
      <p>{description}</p>
    </div>
  );
}

export function Pager({ slug, lang }: { slug: Slug; lang: Language }) {
  const pages = getPages(lang);
  const i = pages.findIndex((p) => p.slug === slug);
  const prev = pages[i - 1],
    next = pages[i + 1];
  return (
    <nav aria-label={translate(lang)("Keep reading", "이어서 읽기")} className="pager">
      {prev && (
        <Link href={href(lang, prev.slug)}>
          <ArrowLeft size={16} />
          {prev.title}
        </Link>
      )}
      {next && (
        <Link className="next" href={href(lang, next.slug)}>
          {next.title}
          <ArrowRight size={16} />
        </Link>
      )}
    </nav>
  );
}
