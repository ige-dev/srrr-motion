import { Shell, metadataFor } from "../shell";
export { viewport } from "../shell";
export const metadata = metadataFor("ko");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="ko">{children}</Shell>;
}
