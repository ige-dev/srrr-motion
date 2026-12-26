import { Article, articleParams, articleMetadata, type ArticleProps } from "../../article";
export const dynamicParams = false;
export function generateStaticParams() {
  return articleParams();
}
export async function generateMetadata({ params }: ArticleProps) {
  return articleMetadata("en", (await params).slug);
}
export default async function Page({ params }: ArticleProps) {
  return <Article lang="en" slug={(await params).slug} />;
}
