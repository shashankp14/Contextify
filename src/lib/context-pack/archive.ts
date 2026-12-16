import type { Pack } from "./files";
export async function archive(pack: Pack) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const [path, content] of Object.entries(pack))
    zip.file(path, content, { createFolders: false });
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
export async function download(pack: Pack) {
  const data = await archive(pack);
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(data)], { type: "application/zip" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "contextify.zip";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
