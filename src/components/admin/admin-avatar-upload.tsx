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

type AdminAvatarUploadProps = {
  userId: string;
  value: string;
  onChange: (url: string) => void;
  onPersist?: (url: string) => Promise<{ ok: boolean; error?: string }>;
  onError?: (message: string | null) => void;
};

export function AdminAvatarUpload({
  userId,
  value,
  onChange,
  onPersist,
  onError
}: AdminAvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const displayUrl = preview ?? value;

  async function handleFile(file: File) {
    if (!ACCEPTED.includes(file.type as (typeof ACCEPTED)[number])) {
      const msg = "Use a JPG, PNG, or WebP image.";
      onError?.(msg);
      setStatus(msg);
      return;
    }
    if (file.size > MAX_BYTES) {
      const msg = "Image must be 5 MB or smaller.";
      onError?.(msg);
      setStatus(msg);
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setUploading(true);
    setStatus(null);
    onError?.(null);

    try {
      const supabase = createClient();
      const ext = extForMime(file.type);
      const path = `admin/${userId}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage.from(AVATAR_BUCKET).upload(path, file, {
        upsert: true,
        contentType: file.type
      });
      if (uploadError) {
        onError?.(uploadError.message);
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
      const msg = e instanceof Error ? e.message : "Upload failed.";
      onError?.(msg);
      setStatus(msg);
      setPreview(null);
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localPreview);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="group relative h-24 w-24 overflow-hidden rounded-full border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:opacity-50"
        aria-label="Upload profile photo"
      >
        {displayUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={displayUrl} alt="" className="h-full w-full rounded-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-full bg-[rgba(244,244,246,0.08)] font-display text-2xl font-light tracking-tight text-[#fafafa]">
            N
          </span>
        )}
        <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] text-[#fafafa] transition group-hover:border-white/30">
          <Camera className="h-4 w-4" aria-hidden />
        </span>
        {uploading ? (
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/70 text-xs text-[#a1a1aa]">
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
        className="text-xs text-[#71717a] underline-offset-2 hover:text-[#fafafa] hover:underline disabled:opacity-50"
      >
        Change photo
      </button>
      {status ? (
        <p
          className={`text-xs ${status === "Saved" ? "text-[#71717a]" : "text-red-400"}`}
          role="status"
        >
          {status}
        </p>
      ) : null}
    </div>
  );
}
