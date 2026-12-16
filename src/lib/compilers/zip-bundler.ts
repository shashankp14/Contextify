import { ordered } from "../sequence/order";
import { exportFiles, type ExportTool } from "../context-pack/export";
import JSZip from "jszip";
import { GeneratedBundleSchema, type Bundle } from "../schemas/blueprint";
import { adapters } from "./adapter-compiler";
import { ApiError } from "../llm/free-router";
export async function makeZip(input: Bundle, tool?: ExportTool) {
  const { blueprint, files } = GeneratedBundleSchema.parse(input);
  if (!("format" in blueprint)) {
    const names = Object.keys(adapters(blueprint));
    if (
      names.some((k) => !files[k]) ||
      Object.keys(files).length !== names.length + 5
    )
      throw new ApiError(409, "INVALID_BUNDLE");
  }
  const zip = new JSZip();
  for (const [path, body] of Object.entries(
    tool
      ? exportFiles(input, tool)
      : "format" in blueprint
        ? ordered(blueprint.features, files)
        : files,
  ))
    zip.file(path, body + "\n", { createFolders: false });
  return zip.generateAsync({ type: "arraybuffer", compression: "DEFLATE" });
}
