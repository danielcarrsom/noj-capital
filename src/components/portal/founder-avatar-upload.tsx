"use client";

import { Camera } from "lucide-react";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_BUCKET = "avatars";

function extForMime(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

type FounderAvatarUploadProps = {
  userId: string;
  fullName: string;
  value: string;
  onChange: (url: string) => void;
  onPersist?: (url: string) => Promise<{ ok: boolean; error?: string }>;
};

export function FounderAvatarUpload({
  userId,
  fullName,
  value,
  onChange,
  onPersist
}: FounderAvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const displayUrl = preview ?? value;
  const initials = initialsFromName(fullName);

  async function handleFile(file: File) {
    if (!ACCEPTED.includes(file.type as (typeof ACCEPTED)[number])) {
      setStatus("Use a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setStatus("Image must be 5 MB or smaller.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setUploading(true);
    setStatus(null);

    try {
      const supabase = createClient();
      const ext = extForMime(file.type);
      const path = `founders/${userId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from(AVATAR_BUCKET).upload(path, file, {
        upsert: true,
        contentType: file.type
      });
      if (uploadError) {
        setStatus(uploadError.message);
        setPreview(null);
        return;
      }
      const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
      onChange(data.publicUrl);

      if (onPersist) {
        const result = await onPersist(data.publicUrl);
        setStatus(result.ok ? "Saved" : (result.error ?? "Could not save."));
      } else {
        setStatus("Saved");
      }
      setPreview(null);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Upload failed.");
      setPreview(null);
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localPreview);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col items-center gap-2 pb-2">
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="group relative h-24 w-24 overflow-hidden rounded-full border border-noj-line bg-noj-black focus:outline-none focus-visible:ring-2 focus-visible:ring-noj-white/50 disabled:opacity-50"
        aria-label="Upload profile photo"
      >
        {displayUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={displayUrl} alt="" className="h-full w-full rounded-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-full bg-noj-line/30 font-[family-name:var(--font-dm-mono)] text-sm uppercase text-noj-dim">
            {initials}
          </span>
        )}
        <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border border-noj-line bg-noj-black text-noj-white transition group-hover:border-noj-white/40">
          <Camera className="h-4 w-4" aria-hidden />
        </span>
        {uploading ? (
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-noj-black/70 text-xs text-noj-dim">
            Uploading…
          </span>
        ) : null}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="text-xs text-noj-dim underline-offset-2 hover:text-noj-white hover:underline disabled:opacity-50"
      >
        Change photo
      </button>
      {status ? (
        <p className={`text-xs ${status === "Saved" ? "text-noj-dim" : "text-red-400"}`} role="status">
          {status}
        </p>
      ) : null}
    </div>
  );
}
