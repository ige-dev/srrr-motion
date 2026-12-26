import ServerPage from "../../server-page";
import { pageMeta } from "../../site-meta";
export const metadata = { ...pageMeta("ko", "nextjs"), title: "Next.js와 SSR" };

export default function Page() {
  return <ServerPage lang="ko" />;
}
