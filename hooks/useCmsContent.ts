"use client";

import { useEffect, useState } from "react";
import { defaultCmsContent, type CmsContent } from "@/lib/cms";
import { fetchCmsContent, isSupabaseConfigured, persistCmsContent } from "@/lib/supabase";

export async function readCmsContent(): Promise<CmsContent> {
  return isSupabaseConfigured() ? fetchCmsContent() : defaultCmsContent;
}

let saveQueue = Promise.resolve();

export function saveCmsContent(content: CmsContent, options: { deletedProjectIds?: string[] } = {}) {
  const operation = saveQueue.then(() => persistCmsContent(content, options));
  saveQueue = operation.catch(() => undefined);
  return operation;
}

export function useCmsContentState() {
  const [content, setContent] = useState<CmsContent>(defaultCmsContent);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    readCmsContent()
      .then((nextContent) => {
        if (active) {
          setContent(nextContent);
          setError("");
        }
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load portfolio content.");
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return { content, isLoading, error };
}

export function useCmsContent() {
  return useCmsContentState().content;
}
