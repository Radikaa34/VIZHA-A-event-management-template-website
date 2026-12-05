"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
const Studio = dynamic(() => import("@/components/stage-experience/Studio"), { ssr: false });
/** Internal tool used by `npm run renders` to produce the placeholder imagery. */
export default function Page() {
  const [q, set] = useState<string | null>(null);
  useEffect(() => set(location.search), []);
  return q === null ? null : <Studio query={q} />;
}
