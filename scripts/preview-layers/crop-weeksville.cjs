// Derive the two display plates and UI details from the native Weeksville capture.
const crops = [
  ["atlas-fold", 360, 648, 684, 681],
  ["atlas-street-map", 60, 642, 990, 651],
  ["atlas-map-key", 42, 1420, 714, 154],
  ["atlas-arrival", 48, 1700, 1164, 580],
  ["atlas-condition", 57, 2304, 480, 216],
  ["atlas-go", 57, 2523, 1176, 163],
];

async function cropArtwork() {
  const path = await import("node:path");
  const { default: sharp } = await import("sharp");
  const projects = path.resolve(__dirname, "../../public/projects");
  const capture = path.join(projects, "fresh-greens/daylight-key/01-weeksville-daylight-preview.png");
  const artwork = path.join(projects, "preview-art");
  const source = path.join(__dirname, "atlas-source");

  // Both oversized symbols obscure the end of the route in the screenshot.
  // The small registered patch shows the same streets in a second native frame.
  // On the editorial plates, the road symbol points into the long eastbound
  // leg while the finish stays at its captured coordinate.
  const road = await sharp(path.join(source, "enroute-hazard-road.svg"), { density: 192 })
    .resize(149, 120).png().toBuffer();
  // The native symbol has a detached dot below its tip. On the printed map
  // the tip itself marks the endpoint at (913, 810).
  const { readFile } = await import("node:fs/promises");
  const symbol = await readFile(path.join(projects, "fresh-greens/pocket-map/destination-home.svg"), "utf8");
  const pinOnly = symbol.replace(/<circle cx="48" cy="92"[^>]*\/>/, "");
  const finish = await sharp(Buffer.from(pinOnly), { density: 192 })
    .resize(156, 156).png().toBuffer();
  // Retouch the seam where the source patch meets the captured location dot.
  const approach = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="26" height="36"><path d="M14 0 L12 36" stroke="#ffb547" stroke-width="14" fill="none"/></svg>');
  // The captured gray alternate stops at the preceding intersection. Carry
  // its last block along the street centerline until it meets the north-south
  // leg behind the finish pin. The shared approach stays orange.
  const alternateBlock = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="171" height="20" viewBox="0 0 171 20">' +
    '<path d="M0 3.6 L169 16.1" fill="none" stroke="#babab6" stroke-width="5.9"/></svg>',
  );
  const map = await sharp(capture).composite([
    { input: path.join(source, "weeksville-map-under-pins.png"), left: 773, top: 663 },
    { input: alternateBlock, left: 741, top: 777 },
    { input: road, left: 584, top: 975 },
    { input: approach, left: 895, top: 892 },
    { input: finish, left: 835, top: 678 },
  ]).png().toBuffer();

  for (const [target, left, top, width, height] of crops) {
    const plate = target === "atlas-fold" || target === "atlas-street-map";
    await sharp(plate ? map : capture).extract({ left, top, width, height })
      .webp({ lossless: true }).toFile(path.join(artwork, target + ".webp"));
  }
}

cropArtwork().catch(error => { console.error(error); process.exitCode = 1; });
