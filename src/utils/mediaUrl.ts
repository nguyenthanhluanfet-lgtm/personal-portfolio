import { MediaSourceType } from '../types/portfolio';

export interface ParsedMediaResult {
  isValid: boolean;
  type: MediaSourceType;
  originalUrl: string;
  directUrl: string;
  embedUrl?: string;
  fileId?: string;
  providerName: string;
  warning?: string;
  isIframeRequired?: boolean;
}

/**
 * Extracts Google Drive file ID from various link formats
 */
export function extractGoogleDriveId(url: string): string | null {
  if (!url || typeof url !== 'string') return null;

  // Pattern: drive.google.com/file/d/{FILE_ID}/...
  const fileDMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]{20,})/i);
  if (fileDMatch && fileDMatch[1]) return fileDMatch[1];

  // Pattern: drive.google.com/open?id={FILE_ID} or ?id={FILE_ID}
  const idParamMatch = url.match(/[?&]id=([a-zA-Z0-9_-]{20,})/i);
  if (idParamMatch && idParamMatch[1]) return idParamMatch[1];

  // Pattern: drive.google.com/uc?export=view&id={FILE_ID}
  const ucMatch = url.match(/\/uc\?(?:.*&)?id=([a-zA-Z0-9_-]{20,})/i);
  if (ucMatch && ucMatch[1]) return ucMatch[1];

  return null;
}

/**
 * Converts GitHub blob URL to raw.githubusercontent.com URL
 */
export function convertGithubUrlToRaw(url: string): string | null {
  if (!url) return null;
  // Format: https://github.com/owner/repo/blob/branch/path/to/file.png
  const githubBlobRegex = /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/i;
  const match = url.match(githubBlobRegex);
  if (match) {
    const [, owner, repo, branch, path] = match;
    return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path}`;
  }
  return null;
}

/**
 * Extracts YouTube video ID and formats embed URL
 */
export function parseYouTubeUrl(url: string): { videoId: string; embedUrl: string } | null {
  if (!url) return null;

  // youtu.be/{ID}
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/i);
  if (shortMatch && shortMatch[1]) {
    return {
      videoId: shortMatch[1],
      embedUrl: `https://www.youtube.com/embed/${shortMatch[1]}`,
    };
  }

  // youtube.com/watch?v={ID}
  const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/i);
  if (watchMatch && watchMatch[1]) {
    return {
      videoId: watchMatch[1],
      embedUrl: `https://www.youtube.com/embed/${watchMatch[1]}`,
    };
  }

  // youtube.com/embed/{ID}
  const embedMatch = url.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/i);
  if (embedMatch && embedMatch[1]) {
    return {
      videoId: embedMatch[1],
      embedUrl: `https://www.youtube.com/embed/${embedMatch[1]}`,
    };
  }

  return null;
}

/**
 * Extracts Vimeo video ID and formats embed URL
 */
export function parseVimeoUrl(url: string): { videoId: string; embedUrl: string } | null {
  if (!url) return null;
  const match = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)/i);
  if (match && match[3]) {
    return {
      videoId: match[3],
      embedUrl: `https://player.vimeo.com/video/${match[3]}`,
    };
  }
  return null;
}

/**
 * Comprehensive parser for images, videos, Drive links, GitHub and external assets
 */
export function parseMediaUrl(inputUrl: string): ParsedMediaResult {
  const trimmed = (inputUrl || '').trim();

  if (!trimmed) {
    return {
      isValid: false,
      type: 'external',
      originalUrl: '',
      directUrl: '',
      providerName: 'Không xác định',
      warning: 'Vui lòng nhập đường dẫn URL.',
    };
  }

  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return {
      isValid: false,
      type: 'external',
      originalUrl: trimmed,
      directUrl: trimmed,
      providerName: 'URL không hợp lệ',
      warning: 'URL phải bắt đầu bằng http:// hoặc https://',
    };
  }

  // 1. Google Drive Detection
  if (trimmed.includes('drive.google.com')) {
    const driveId = extractGoogleDriveId(trimmed);
    if (driveId) {
      return {
        isValid: true,
        type: 'google-drive',
        originalUrl: trimmed,
        // High-speed CDN direct image URL
        directUrl: `https://lh3.googleusercontent.com/d/${driveId}`,
        // Iframe preview embed
        embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
        fileId: driveId,
        providerName: 'Google Drive',
        warning:
          'Lưu ý: File Google Drive phải được bật quyền "Bất kỳ ai có đường liên kết đều có thể xem" (Anyone with the link - Viewer) để ảnh hiển thị công khai.',
      };
    } else {
      return {
        isValid: false,
        type: 'google-drive',
        originalUrl: trimmed,
        directUrl: trimmed,
        providerName: 'Google Drive',
        warning: 'Không thể nhận diện File ID từ link Google Drive này. Vui lòng kiểm tra lại link chia sẻ.',
      };
    }
  }

  // 2. GitHub Raw / Blob Detection
  if (trimmed.includes('github.com')) {
    const rawGithub = convertGithubUrlToRaw(trimmed);
    if (rawGithub) {
      return {
        isValid: true,
        type: 'github',
        originalUrl: trimmed,
        directUrl: rawGithub,
        providerName: 'GitHub Repository',
      };
    }
    // If it's already raw.githubusercontent.com
    if (trimmed.includes('raw.githubusercontent.com')) {
      return {
        isValid: true,
        type: 'github',
        originalUrl: trimmed,
        directUrl: trimmed,
        providerName: 'GitHub Raw Asset',
      };
    }
  }

  // 3. YouTube Detection
  const ytParsed = parseYouTubeUrl(trimmed);
  if (ytParsed) {
    return {
      isValid: true,
      type: 'video',
      originalUrl: trimmed,
      directUrl: ytParsed.embedUrl,
      embedUrl: ytParsed.embedUrl,
      fileId: ytParsed.videoId,
      providerName: 'YouTube',
      isIframeRequired: true,
    };
  }

  // 4. Vimeo Detection
  const vimeoParsed = parseVimeoUrl(trimmed);
  if (vimeoParsed) {
    return {
      isValid: true,
      type: 'video',
      originalUrl: trimmed,
      directUrl: vimeoParsed.embedUrl,
      embedUrl: vimeoParsed.embedUrl,
      fileId: vimeoParsed.videoId,
      providerName: 'Vimeo',
      isIframeRequired: true,
    };
  }

  // 5. Document Detection (PDF)
  if (trimmed.toLowerCase().endsWith('.pdf') || trimmed.includes('/pdf')) {
    return {
      isValid: true,
      type: 'document',
      originalUrl: trimmed,
      directUrl: trimmed,
      providerName: 'PDF Document',
    };
  }

  // 6. Direct / External Image Detection
  const isImageExtension = /\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(trimmed);
  return {
    isValid: true,
    type: isImageExtension ? 'direct' : 'external',
    originalUrl: trimmed,
    directUrl: trimmed,
    providerName: isImageExtension ? 'Ảnh công khai trực tiếp' : 'External Asset Link',
  };
}
