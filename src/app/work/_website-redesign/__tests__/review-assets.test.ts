import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, test } from "vitest";

const exhibitRoot = join(process.cwd(), "public/projects/julius-website");

function listFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

// Media stays accessible by URL even when a page stops linking to it.
// Review any added or replaced exhibit before accepting a new snapshot.
test("only reviewed copies of the Julius Website exhibits are served", () => {
  const manifest = listFiles(exhibitRoot).sort().map(path => ({
    file: relative(exhibitRoot, path),
    digest: createHash("sha256").update(readFileSync(path)).digest("hex"),
  }));
  expect(manifest).toMatchSnapshot();
});

test("the shared Career Map cover uses the reviewed print and motion artwork", () => {
  const cover = join(process.cwd(), "public/projects/preview-art/julius/website-cover");
  const digests = ["webp", "svg"].map(extension =>
    createHash("sha256").update(readFileSync(cover + "." + extension)).digest("hex")
  );
  expect(digests).toMatchSnapshot();
});
