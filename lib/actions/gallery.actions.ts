"use server";

import { revalidatePath, unstable_cache, updateTag } from "next/cache";
import type { GalleryImage } from "@/lib/db";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";

// Cached across requests so public pages don't hit Supabase on every visit.
// Admin mutations below call updateTag(GALLERY_TAG); the hourly revalidate only
// covers edits made directly in the Supabase dashboard.
const GALLERY_TAG = "gallery";

const getGalleryImagesCached = unstable_cache(
  async (): Promise<GalleryImage[]> => {
    const { data, error } = await supabaseAdmin
      .from("gallery")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  },
  ["gallery:all"],
  { tags: [GALLERY_TAG], revalidate: 3600 },
);

export async function getGalleryImages(): Promise<GalleryImage[]> {
  try {
    return await getGalleryImagesCached();
  } catch (error) {
    // Thrown inside the cached function so a failed query is never cached.
    console.error("Error fetching gallery images:", error);
    return [];
  }
}

export async function addGalleryImage(
  url: string,
  alt?: string,
): Promise<GalleryImage | null> {
  await requireAdmin();

  const { data, error } = await supabaseAdmin
    .from("gallery")
    .insert({ url, alt: alt || null })
    .select()
    .single();

  if (error) {
    console.error("Error adding gallery image:", error);
    return null;
  }

  updateTag(GALLERY_TAG);
  revalidatePath("/admin");
  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/galerija", "page");

  return data;
}

export async function deleteGalleryImage(id: string): Promise<void> {
  await requireAdmin();

  // First fetch the image to get the URL
  const { data: image, error: fetchError } = await supabaseAdmin
    .from("gallery")
    .select("url")
    .eq("id", id)
    .single();

  if (fetchError || !image) {
    throw new Error("Image not found");
  }

  const url = image.url;

  // Extract filename from the Supabase public URL
  // Example: https://[projectId].supabase.co/storage/v1/object/public/gallery-images/filename.webp
  const urlParts = url.split("/");
  const filename = urlParts[urlParts.length - 1];

  if (filename) {
    // Delete from storage
    const { error: storageError } = await supabaseAdmin.storage
      .from("gallery-images")
      .remove([filename]);

    if (storageError) {
      console.error("Failed to delete from storage:", storageError);
      // We'll continue and delete the DB record anyway
    }
  }

  // Delete from database
  const { error: dbError } = await supabaseAdmin
    .from("gallery")
    .delete()
    .eq("id", id);

  if (dbError) {
    throw new Error(dbError.message);
  }

  updateTag(GALLERY_TAG);
  revalidatePath("/admin");
  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/galerija", "page");
}
