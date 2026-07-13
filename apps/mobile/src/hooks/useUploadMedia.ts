import { useMutation } from '@tanstack/react-query';
import { uploadsApi } from '@/api/endpoints';
import { apiUpload } from '@/api/client';
import type { PickedMedia } from '@/components/MediaPicker';

export function useUploadMedia() {
  return useMutation({
    mutationFn: async ({
      media,
      purpose,
    }: {
      media: PickedMedia[];
      purpose: string;
    }) => {
      const results: Array<{
        type: 'image' | 'video';
        url: string;
        width?: number;
        height?: number;
      }> = [];

      for (const item of media) {
        if (item.type === 'file') continue;

        const signed = await uploadsApi.getSignedUrl(
          purpose,
          item.mimeType,
          item.fileName,
        );
        await apiUpload(signed.uploadUrl, item.uri, item.mimeType);
        results.push({
          type: item.type === 'video' ? 'video' : 'image',
          url: signed.publicUrl,
          width: item.width,
          height: item.height,
        });
      }

      return results;
    },
  });
}
