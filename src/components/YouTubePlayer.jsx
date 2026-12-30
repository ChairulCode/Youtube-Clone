import { useEffect, useRef } from "react";
import PropTypes from "prop-types";

let youtubeApiPromise;

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!youtubeApiPromise) {
    youtubeApiPromise = new Promise((resolve, reject) => {
      const previousCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previousCallback?.();
        resolve(window.YT);
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.onerror = () => reject(new Error("YouTube player API failed to load."));
        document.head.appendChild(script);
      }
    });
  }
  return youtubeApiPromise;
}

export default function YouTubePlayer({
  videoId,
  onProgress,
  onQualifiedView,
  startSeconds = 0,
  onError,
}) {
  const containerRef = useRef(null);
  const callbacksRef = useRef({ onProgress, onQualifiedView });
  callbacksRef.current = { onProgress, onQualifiedView, onError };

  useEffect(() => {
    let player;
    let interval;
    let disposed = false;
    let lastTime = null;
    let watchedSeconds = 0;
    let lastSavedTime = 0;
    let viewSent = false;
    const sessionId = crypto.randomUUID().replace(/-/g, "");

    loadYouTubeApi()
      .then((YT) => {
        if (disposed || !containerRef.current) return;
        player = new YT.Player(containerRef.current, {
          videoId,
          playerVars: {
            rel: 0,
            playsinline: 1,
            start: Math.max(0, Math.floor(startSeconds)),
          },
          events: {
            onError: () => {
              callbacksRef.current.onError?.("Video gagal diputar oleh YouTube.");
            },
            onStateChange: ({ data }) => {
              if (data === YT.PlayerState.PLAYING && !interval) {
                interval = window.setInterval(() => {
                  const currentTime = Math.floor(player.getCurrentTime());
                  const duration = Math.floor(player.getDuration());
                  if (lastTime != null) {
                    const delta = currentTime - lastTime;
                    if (delta > 0 && delta <= 8) watchedSeconds += delta;
                  }
                  lastTime = currentTime;
                  if (
                    duration > 0 &&
                    (lastSavedTime === 0
                      ? currentTime >= 5
                      : currentTime - lastSavedTime >= 15)
                  ) {
                    callbacksRef.current.onProgress?.(currentTime, duration);
                    lastSavedTime = currentTime;
                  }
                  if (
                    !viewSent &&
                    duration > 0 &&
                    watchedSeconds >= Math.min(
                      duration,
                      Math.min(30, Math.max(5, duration * 0.1)),
                    )
                  ) {
                    callbacksRef.current.onQualifiedView?.(
                      sessionId,
                      Math.ceil(watchedSeconds),
                      duration,
                    );
                    viewSent = true;
                  }
                }, 5000);
              } else if (data !== YT.PlayerState.PLAYING && interval) {
                window.clearInterval(interval);
                interval = null;
                lastTime = null;
                if (player?.getDuration) {
                  callbacksRef.current.onProgress?.(
                    Math.floor(player.getCurrentTime()),
                    Math.floor(player.getDuration()),
                  );
                }
              }
            },
          },
        });
      })
      .catch(() => {
        if (!disposed) {
          callbacksRef.current.onError?.("Pemutar YouTube gagal dimuat.");
        }
      });

    return () => {
      disposed = true;
      if (interval) window.clearInterval(interval);
      player?.destroy();
    };
  }, [startSeconds, videoId]);

  return <div ref={containerRef} />;
}

YouTubePlayer.propTypes = {
  videoId: PropTypes.string.isRequired,
  onProgress: PropTypes.func,
  onQualifiedView: PropTypes.func,
  startSeconds: PropTypes.number,
  onError: PropTypes.func,
};
