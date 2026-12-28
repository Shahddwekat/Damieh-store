"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";

// Next.js keeps a page in memory after leaving it. The new key starts the page
// clean next time, without old changes that were never saved.
export default function Fresh({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((current) => current + 1), []);
  return <Fragment key={visit}>{children}</Fragment>;
}
