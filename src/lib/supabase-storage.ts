import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Mengunggah file gambar ke Supabase Storage dengan validasi tipe, ukuran, dan nama file acak.
 */
export async function uploadImageToSupabase(
  file: File,
  folder: "payments" | "tickets" | "handovers"
): Promise<{ publicUrl: string; path: string }> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Tipe file harus berupa gambar JPG, PNG, atau WebP.");
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "kostrack-uploads";

  if (!supabaseUrl || !serviceKey) {
    throw new Error(
      "Konfigurasi Supabase Storage belum lengkap di .env (NEXT_PUBLIC_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY)."
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const ext = MIME_TO_EXT[file.type] ?? "jpg";
  const randomName = `${crypto.randomUUID()}.${ext}`;
  const path = `${folder}/${randomName}`;
  const arrayBuffer = await file.arrayBuffer();

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, Buffer.from(arrayBuffer), {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal mengunggah gambar: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return {
    publicUrl: data.publicUrl,
    path,
  };
}
