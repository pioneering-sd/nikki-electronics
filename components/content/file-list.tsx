import { Download, FileText } from "lucide-react";
import type { FileLink } from "@/lib/content/types";

const size = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
const format = (url: string) => /\.([a-z0-9]+)$/i.exec(url)?.[1].toUpperCase() ?? "File";
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function FileList({ files }: { files: FileLink[] }) {
  return (
    <ul className="border-t border-line-strong">
      {files.map((file) => (
        <li key={file.id} className="border-b border-line">
          <a href={file.url} target="_blank" rel="noreferrer" className="group flex items-center gap-4 py-4">
            <FileText className="size-6 shrink-0 text-soft" strokeWidth={1.5} aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block font-medium group-hover:underline">{file.title}</span>
              <span className="text-sm text-soft">{[file.kind, format(file.url), size(file.sizeBytes), file.updatedAt && `updated ${day.format(new Date(file.updatedAt))}`].filter(Boolean).join(", ")}</span>
            </span>
            <Download className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
