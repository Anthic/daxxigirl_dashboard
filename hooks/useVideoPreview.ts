import { useState, useCallback } from "react";
import { VideoPreviewData } from "@/components/ui/VideoPreviewModal";

/**
 * useVideoPreview — Reusable hook for managing video preview modal state.
 *
 * Usage anywhere in dashboard:
 *
 *   const { previewVideo, openPreview, closePreview } = useVideoPreview();
 *
 *   // Open the modal:
 *   <button onClick={() => openPreview({
 *     id: video.id,
 *     title: video.title,
 *     thumbnail: video.thumbnail,
 *     trailer: video.trailer,
 *     encodingStatus: video.encodingStatus,
 *     ...
 *   })}>
 *     <FiEye />
 *   </button>
 *
 *   // Render the modal (once per page/component):
 *   <VideoPreviewModal video={previewVideo} onClose={closePreview} />
 */
export function useVideoPreview() {
  const [previewVideo, setPreviewVideo] = useState<VideoPreviewData | null>(null);

  const openPreview = useCallback((video: VideoPreviewData) => {
    setPreviewVideo(video);
  }, []);

  const closePreview = useCallback(() => {
    setPreviewVideo(null);
  }, []);

  return { previewVideo, openPreview, closePreview };
}
