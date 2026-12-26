import { Shell, metadataFor } from "../shell";
export { viewport } from "../shell";
export const metadata = metadataFor("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="en">{children}</Shell>;
}
