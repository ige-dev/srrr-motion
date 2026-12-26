import ServerPage from "../../server-page";
import { pageMeta } from "../../site-meta";
export const metadata = { ...pageMeta("en", "nextjs"), title: "Next.js and SSR" };

export default function Page() {
  return <ServerPage lang="en" />;
}
