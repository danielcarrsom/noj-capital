"use client";

import { Camera } from "lucide-react";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/language-context";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_BYTES = 5 * 1024 * 1024;
/** Investor profile photos in the public `avatars` storage bucket. */
const AVATAR_BUCKET = "avatars";

function extForMime(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

type InvestorAvatarUploadProps = {
  userId: string;
  value: string;
  onChange: (url: string) => void;
  onError?: (message: string | null) => void;
};

export function InvestorAvatarUpload({ userId, value, onChange, onError }: InvestorAvatarUploadProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const displayUrl = preview ?? value;

  async function handleFile(file: File) {
    if (!ACCEPTED.includes(file.type as (typeof ACCEPTED)[number])) {
      onError?.(t("investorOnboarding.avatarInvalidType"));
      return;
    }
    if (file.size > MAX_BYTES) {
      onError?.(t("investorOnboarding.avatarTooLarge"));
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setUploading(true);
    onError?.(null);

    try {
      const supabase = createClient();
      const ext = extForMime(file.type);
      const path = `${userId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from(AVATAR_BUCKET).upload(path, file, {
        upsert: true,
        contentType: file.type
      });
      if (uploadError) {
        onError?.(uploadError.message);
        setPreview(null);
        return;
      }
      const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
      onChange(data.publicUrl);
      onError?.(null);
      setPreview(null);
    } catch (e) {
      onError?.(e instanceof Error ? e.message : t("investorOnboarding.avatarUploadFailed"));
      setPreview(null);
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localPreview);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="block space-y-3 py-4">
      <span className="block text-noj-dim">{t("investorOnboarding.avatarLabel")}</span>
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="group relative h-24 w-24 overflow-hidden rounded-full border border-noj-line bg-noj-black focus:outline-none focus-visible:ring-2 focus-visible:ring-noj-white/50 disabled:opacity-50"
        aria-label={t("investorOnboarding.avatarPick")}
      >
        {displayUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={displayUrl} alt="" className="h-full w-full rounded-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-full bg-noj-line/30 font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">
            {t("investorOnboarding.avatarEmpty")}
          </span>
        )}
        <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border border-noj-line bg-noj-black text-noj-white transition group-hover:border-noj-white/40">
          <Camera className="h-4 w-4" aria-hidden />
        </span>
        {uploading ? (
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-noj-black/70 text-xs text-noj-dim">
            {t("investorOnboarding.avatarUploading")}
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
    </div>
  );
}

