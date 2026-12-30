const PLACEHOLDER_URL_PATTERN =
  /(?:no[-_]?thumbnail|placeholder|\/vi\/(?:undefined|null|0)(?:\/|$))/i;
const YOUTUBE_HQ_THUMBNAIL_PATTERN = /\/vi\/[^/]+\/(?:hq|sd|maxres)default\./i;

export function isKnownPlaceholderThumbnail(url) {
  return !url || PLACEHOLDER_URL_PATTERN.test(url);
}

export function isLowResolutionYoutubePlaceholder(url, naturalWidth) {
  return (
    naturalWidth > 0 &&
    naturalWidth <= 120 &&
    YOUTUBE_HQ_THUMBNAIL_PATTERN.test(url || "")
  );
}

export function getChannelUrl(video) {
  if (video?.channel_url) return video.channel_url;
  return video?.youtube_channel_id
    ? `https://www.youtube.com/channel/${encodeURIComponent(video.youtube_channel_id)}`
    : "";
}
