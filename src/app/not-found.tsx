import type { Metadata } from "next";
import Link from "next/link";
import { Myles97Icon } from "@/components/myles-97/icons";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="myles97-error-shell" id="main-content" tabIndex={-1}>
      <section className="myles97-system-dialog" aria-labelledby="not-found-heading">
        <header className="myles97-system-dialog-titlebar">
          <Myles97Icon name="app" size={16} variant="color" />
          <strong>Myles 98 · File search</strong>
        </header>
        <div className="myles97-file-scan" aria-hidden="true">
          <div className="myles97-file-sprite" />
        </div>
        <div className="myles97-system-dialog-body">
          <h1 id="not-found-heading">
            <span className="sr-only">404.</span> Page not found
          </h1>
          <p>There’s no file at this address. My case studies are in Projects.</p>
        </div>
        <div className="myles97-system-dialog-actions">
          <Link className="reader-control" href="/#selected-work">
            <Myles97Icon name="folder" size={24} variant="color" />
            Open Projects
          </Link>
          <Link href="/">Return to Desktop</Link>
        </div>
      </section>
    </main>
  );
}
