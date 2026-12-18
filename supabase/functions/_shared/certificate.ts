// Premium navy/gold MPS certificate rendered as a dependency-free vector PDF.
const W = 792, H = 612;
type RGB = [number, number, number];
const NAVY: RGB = [0.051, 0.106, 0.18];
const NAVY2: RGB = [0.094, 0.169, 0.267];
const GOLD: RGB = [0.776, 0.561, 0.137];
const GOLD2: RGB = [0.961, 0.745, 0.282];
const IVORY: RGB = [0.988, 0.976, 0.945];
const INK: RGB = [0.137, 0.176, 0.243];
const MUTED: RGB = [0.361, 0.408, 0.486];

function pdfText(value: string): string {
  const normalized = value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/·/g, "-");
  let out = "";
  for (const ch of normalized) {
    const code = ch.codePointAt(0) || 63;
    if (ch === "\\" || ch === "(" || ch === ")") out += "\\" + ch;
    else if (code >= 32 && code <= 126) out += ch;
    else if (code <= 255) out += "\\" + code.toString(8).padStart(3, "0");
    else out += "?";
  }
  return out;
}
function width(text: string, size: number, bold = false): number {
  let units = 0;
  for (const ch of text) {
    if (ch === " ") units += 0.25;
    else if ("iljtf.,'".includes(ch)) units += 0.28;
    else if ("MW@%".includes(ch)) units += 0.88;
    else if (ch >= "A" && ch <= "Z") units += 0.67;
    else if (ch >= "0" && ch <= "9") units += 0.5;
    else units += 0.5;
  }
  return units * size * (bold ? 1.04 : 1);
}
function fit(text: string, start: number, max: number, bold = false): number {
  let size = start;
  while (size > 12 && width(text, size, bold) > max) size -= 1;
  return size;
}

export function certificatePdf(fullName: string, issuedDate: string, certificateId: string): Uint8Array {
  const ops: string[] = [];
  const color = (c: RGB, stroke = false) => ops.push(`${c.join(" ")} ${stroke ? "RG" : "rg"}`);
  const rect = (x: number, y: number, w: number, h: number, c: RGB, strokeWidth = 0) => {
    if (strokeWidth) { color(c, true); ops.push(`${strokeWidth} w ${x} ${y} ${w} ${h} re S`); }
    else { color(c); ops.push(`${x} ${y} ${w} ${h} re f`); }
  };
  const line = (x1: number, y1: number, x2: number, y2: number, c: RGB, w = 1) => {
    color(c, true); ops.push(`${w} w ${x1} ${y1} m ${x2} ${y2} l S`);
  };
  const circle = (cx: number, cy: number, r: number, c: RGB) => {
    const k = r * 0.5522847498; color(c);
    ops.push(`${cx + r} ${cy} m ${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} c ${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy} c ${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r} c ${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} c f`);
  };
  const text = (value: string, y: number, size: number, font: string, c: RGB, bold = false, x = W / 2) => {
    color(c); ops.push(`BT /${font} ${size} Tf ${x - width(value, size, bold) / 2} ${y} Td (${pdfText(value)}) Tj ET`);
  };

  rect(0, 0, W, H, NAVY);
  rect(16, 16, W - 32, H - 32, IVORY);
  rect(16, 16, W - 32, H - 32, GOLD, 2.4);
  rect(28, 28, W - 56, H - 56, GOLD, 1);
  rect(34, 34, W - 68, H - 68, [0.847, 0.745, 0.502], 0.6);
  for (const [x, y, sx, sy] of [[45, H - 45, 1, -1], [W - 45, H - 45, -1, -1], [45, 45, 1, 1], [W - 45, 45, -1, 1]] as const) {
    line(x, y, x + sx * 45, y, GOLD, 2); line(x, y, x, y + sy * 45, GOLD, 2);
    circle(x + sx * 53, y, 4, GOLD); circle(x, y + sy * 53, 4, GOLD);
  }
  text("M O R T G A G E   F R E E   M O V E M E N T", 535, 13, "F4", NAVY, true);
  line(264, 522, 528, 522, GOLD, 1.2); circle(396, 522, 4, GOLD);
  text("Certificate of Completion", 470, 34, "F2", NAVY, true);
  text("This certifies that", 438, 15, "F3", MUTED);
  text(fullName, 392, fit(fullName, 36, 580, true), "F2", NAVY, true);
  text("has successfully completed the", 362, 14, "F3", MUTED);
  text("Remote MPS Certification Training + Launch Kit", 332, fit("Remote MPS Certification Training + Launch Kit", 21, 620, true), "F2", NAVY, true);
  text("and is recognized as a", 306, 13, "F3", MUTED);
  text("Certified Remote Mortgage Payoff Specialist (MPS)", 278, fit("Certified Remote Mortgage Payoff Specialist (MPS)", 20, 630, true), "F2", GOLD, true);
  text("Prepared to position the front door with integrity, serve homeowners through education,", 242, 12, "F1", INK);
  text("and build a faceless business with consistency and care.", 224, 12, "F1", INK);

  circle(396, 157, 45, GOLD); circle(396, 157, 39, NAVY); circle(396, 157, 34, GOLD2);
  const star: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 21 : 9, a = -Math.PI / 2 + i * Math.PI / 5;
    star.push(`${396 + r * Math.cos(a)} ${163 + r * Math.sin(a)} ${i === 0 ? "m" : "l"}`);
  }
  color(NAVY); ops.push(star.join(" ") + " h f");
  text("MPS", 132, 10, "F4", NAVY, true);

  line(90, 136, 255, 136, NAVY2, 1);
  text(issuedDate, 116, 12, "F1", INK, false, 172);
  text("DATE OF COMPLETION", 98, 7.5, "F4", MUTED, true, 172);
  text("Larry Beacham", 142, 22, "F3", NAVY, false, 620);
  line(537, 136, 702, 136, NAVY2, 1);
  text("Larry Beacham, Founder", 116, 12, "F1", INK, false, 620);
  text("BEACHAM ENTERPRISES", 98, 7.5, "F4", MUTED, true, 620);
  text(`Certificate ID  ${certificateId}`, 58, 9, "F5", MUTED);

  const stream = ops.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 8 0 R /F5 9 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${new TextEncoder().encode(stream).length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  ];
  let pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const offsets: number[] = [];
  objects.forEach((obj, i) => { offsets.push(new TextEncoder().encode(pdf).length); pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`; });
  const xref = new TextEncoder().encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) pdf += `${String(off).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}

export function base64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}
