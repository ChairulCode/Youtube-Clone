import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getChannelUrl,
  isKnownPlaceholderThumbnail,
  isLowResolutionYoutubePlaceholder,
} from "./videoMedia.js";

test("known missing-thumbnail URLs are rejected while real thumbnail URLs are preserved", () => {
  assert.equal(isKnownPlaceholderThumbnail(""), true);
  assert.equal(
    isKnownPlaceholderThumbnail("https://i.ytimg.com/vi/undefined/hqdefault.jpg"),
    true
  );
  assert.equal(
    isKnownPlaceholderThumbnail("https://i.ytimg.com/vi/abc123/hqdefault.jpg"),
    false
  );
});

test("low-resolution YouTube HQ images use the placeholder fallback", () => {
  assert.equal(
    isLowResolutionYoutubePlaceholder(
      "https://i.ytimg.com/vi/abc123/hqdefault.jpg",
      120
    ),
    true
  );
  assert.equal(
    isLowResolutionYoutubePlaceholder(
      "https://i.ytimg.com/vi/abc123/hqdefault.jpg",
      480
    ),
    false
  );
});

test("channel links preserve supplied URLs and can use a real YouTube channel ID", () => {
  assert.equal(
    getChannelUrl({ channel_url: "https://youtube.com/@real-channel" }),
    "https://youtube.com/@real-channel"
  );
  assert.equal(
    getChannelUrl({ youtube_channel_id: "UC-real-channel" }),
    "https://www.youtube.com/channel/UC-real-channel"
  );
  assert.equal(getChannelUrl({}), "");
});
