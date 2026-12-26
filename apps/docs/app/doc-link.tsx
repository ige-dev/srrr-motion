import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

// A desktop reader can see dozens of guide links at once. Fetch the page
// they choose, without requesting every visible example in advance.
export default function DocLink(props: ComponentPropsWithoutRef<typeof Link>) {
  return <Link {...props} prefetch={false} />;
}
