import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import styled from "styled-components";
import ShareIcon from "@mui/icons-material/Share";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import Card from "../components/Card";
import Comments from "../components/comments";
import YouTubePlayer from "../components/YouTubePlayer";
import api from "../api";
import { formatViews } from "../utils/videoFormat";

const Container = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 24px;
  min-width: 0;

  @media (max-width: 900px) {
    flex-direction: column;
  }
`;

const Content = styled.div`
  flex: 5;
  min-width: 0;
  width: 100%;
`;

const VideoWrapper = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 12px;
  background-color: #000;

  iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }
`;

const PlayerStatus = styled.p`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  color: #fff;
  text-align: center;
`;

const Title = styled.h1`
  margin: 14px 0 4px;
  color: ${({ theme }) => theme.text};
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
`;

const Info = styled.div`
  margin-bottom: 14px;
  color: ${({ theme }) => theme.textSoft};
  font-size: 13px;
`;

const Details = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 12px;

  @media (max-width: 640px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

const ChannelContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex-wrap: wrap;
`;

const ChannelInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
`;

const ChannelImage = styled.img`
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  border-radius: 50%;
  object-fit: cover;
`;

const ChannelImagePlaceholder = styled.div`
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.soft};
`;

const ChannelDetails = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  color: ${({ theme }) => theme.text};
`;

const ChannelName = styled.span`
  max-width: 240px;
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const SubscriberCount = styled.span`
  color: ${({ theme }) => theme.textSoft};
  font-size: 12px;
`;

const ActionContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const PlaylistMenu = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const ActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 38px;
  padding: 0 14px;
  border: 0;
  border-radius: 20px;
  background: ${({ theme }) => theme.soft};
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;

  &:hover {
    background: ${({ theme }) => theme.border};
  }

  &[aria-pressed="true"] {
    color: ${({ theme }) => theme.accent};
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const SubscribeButton = styled(ActionButton)`
  background: ${({ $subscribed, theme }) =>
    $subscribed ? "transparent" : theme.text};
  color: ${({ $subscribed, theme }) =>
    $subscribed ? theme.text : theme.bgLighter};
  border: ${({ $subscribed, theme }) =>
    $subscribed ? `1px solid ${theme.border}` : "0"};

  &:hover {
    background: ${({ $subscribed, theme }) =>
      $subscribed ? theme.soft : theme.textSoft};
  }
`;

const Message = styled.p`
  margin: 12px 0 0;
  color: ${({ theme }) => theme.textSoft};
  font-size: 13px;
`;

const Description = styled.div`
  margin: 16px 0;
  padding: 14px;
  border-radius: 12px;
  background: ${({ theme }) => theme.soft};
  color: ${({ theme }) => theme.text};
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
`;

const Recommendation = styled.aside`
  flex: 2;
  min-width: 280px;

  @media (max-width: 900px) {
    display: grid;
    width: 100%;
    min-width: 0;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
    gap: 8px 16px;
  }
`;

const RecommendationTitle = styled.h2`
  margin: 0 0 12px;
  color: ${({ theme }) => theme.text};
  font-size: 16px;
  font-weight: 600;
`;

const Status = styled.p`
  padding: 20px 8px;
  color: ${({ theme }) => theme.textSoft};
  font-size: 14px;
`;

function getCurrentUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return Number(user.id) || null;
  } catch {
    return null;
  }
}

function mapSearchVideo(item, embedId) {
  const snippet = item?.snippet || {};
  const thumbnails = snippet.thumbnails || {};

  return {
    youtube_video_id: embedId,
    youtube_channel_id: snippet.channelId || "",
    title: snippet.title || "Video YouTube",
    description: snippet.description || "",
    thumbnail:
      thumbnails.maxres?.url ||
      thumbnails.standard?.url ||
      thumbnails.high?.url ||
      thumbnails.medium?.url ||
      thumbnails.default?.url ||
      "",
    channel_name: snippet.channelTitle || "",
    published_at: snippet.publishedAt || "",
    youtube_views:
      item.statistics?.viewCount != null
        ? Number(item.statistics.viewCount)
        : null,
  };
}

const Video = () => {
  const { id, embedId } = useParams();
  const location = useLocation();
  const isExternalVideo = Boolean(embedId);
  const [video, setVideo] = useState(null);
  const [playerError, setPlayerError] = useState("");
  const [loading, setLoading] = useState(true);
  const [videoError, setVideoError] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationError, setRecommendationError] = useState("");
  const [reaction, setReaction] = useState("");
  const [reactionCounts, setReactionCounts] = useState({ likes: 0, dislikes: 0 });
  const [actionMessage, setActionMessage] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [localSubscriberCount, setLocalSubscriberCount] = useState(null);
  const [playlistOptions, setPlaylistOptions] = useState([]);
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
  const currentUserId = getCurrentUserId();

  useEffect(() => {
    let active = true;
    setVideo(null);
    setLoading(true);
    setVideoError("");
    setPlayerError("");
    setActionMessage("");
    setReaction("");

    const loadVideo = async () => {
      try {
        if (isExternalVideo) {
          const stateVideo = location.state?.video;
          const query = new URLSearchParams(location.search).get("q")?.trim();

          if (query) {
            try {
              const response = await api.get("/api/youtube/search", {
                params: { q: query },
              });
              const result = response.data.items?.find(
                (item) => item.id?.videoId === embedId,
              );
              if (result) {
                if (active) setVideo(mapSearchVideo(result, embedId));
                return;
              }
            } catch (requestError) {
              if (!stateVideo) throw requestError;
            }
          }

          if (active && stateVideo) {
            setVideo({ ...stateVideo, youtube_video_id: embedId });
            return;
          }

          if (active) {
            setVideo({ youtube_video_id: embedId, title: "Video YouTube" });
          }
          return;
        }

        if (!id) {
          if (active) setVideoError("Video tidak ditemukan.");
          return;
        }

        const response = await api.get(`/api/videos/${id}`);
        if (!active) return;
        setVideo(response.data.video);
      } catch (requestError) {
        if (active) {
          setVideoError(
            requestError.response?.data?.message || "Gagal memuat video.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadVideo();
    return () => {
      active = false;
    };
  }, [embedId, id, isExternalVideo, location.search, location.state]);

  useEffect(() => {
    let active = true;
    const loadRecommendations = async () => {
      try {
        const response = isExternalVideo
          ? await api.get("/api/videos", { params: { limit: 12 } })
          : await api.get(`/api/videos/${id}/related`, {
              params: { limit: 12 },
            });
        if (!active) return;
        setRecommendations(
          (response.data.videos || []).filter(
            (item) => String(item.id) !== String(id),
          ),
        );
        setRecommendationError("");
      } catch {
        if (active) {
          setRecommendationError("Rekomendasi video gagal dimuat.");
        }
      }
    };

    loadRecommendations();
    return () => {
      active = false;
    };
  }, [id, embedId, isExternalVideo]);

  useEffect(() => {
    if (!video?.id) {
      setReaction("");
      setReactionCounts({ likes: 0, dislikes: 0 });
      return;
    }
    let active = true;
    api
      .get(`/api/videos/${video.id}/reaction`)
      .then((response) => {
        if (!active) return;
        setReaction(response.data.reaction || "");
        setReactionCounts({
          likes: Number(response.data.likes) || 0,
          dislikes: Number(response.data.dislikes) || 0,
        });
      })
      .catch(() => {
        if (active) setActionMessage("Reaksi video belum dapat dimuat.");
      });
    return () => {
      active = false;
    };
  }, [video?.id]);

  useEffect(() => {
    const isYoutubeChannel =
      !video?.user_id && Boolean(video?.youtube_channel_id);
    const channelId = isYoutubeChannel ? video?.youtube_channel_id : video?.user_id;
    if (!channelId || !localStorage.getItem("token")) {
      setIsSubscribed(false);
      setLocalSubscriberCount(null);
      return;
    }

    let active = true;
    api
      .get(
        isYoutubeChannel
          ? `/api/youtube/subscriptions/${channelId}/status`
          : `/api/subscriptions/${channelId}/status`,
      )
      .then((response) => {
        if (active) {
          setIsSubscribed(Boolean(response.data.subscribed));
          if (!isYoutubeChannel) {
            setLocalSubscriberCount(Number(response.data.subscribers) || 0);
          }
        }
      })
      .catch(() => {
        if (active) setActionMessage("Status langganan belum dapat dimuat.");
      });

    return () => {
      active = false;
    };
  }, [video?.user_id, video?.youtube_channel_id]);

  const reactToVideo = async (type) => {
    if (!localStorage.getItem("token")) {
      setActionMessage("Masuk untuk memberi reaksi pada video.");
      return;
    }

    try {
      const response = await api.put(`/api/videos/${video.id}/reaction`, {
        type,
      });
      setReaction(response.data.reaction || "");
      setReactionCounts({
        likes: Number(response.data.likes) || 0,
        dislikes: Number(response.data.dislikes) || 0,
      });
      setActionMessage("Reaksi berhasil disimpan.");
    } catch (requestError) {
      setActionMessage(
        requestError.response?.data?.message || "Reaksi gagal disimpan.",
      );
    }
  };

  const savePlaybackProgress = (progressSeconds, durationSeconds) => {
    if (!video?.id || !localStorage.getItem("token") || durationSeconds < 1) {
      return;
    }
    api
      .post(`/api/videos/${video.id}/progress`, {
        progressSeconds,
        durationSeconds,
      })
      .catch(() => setActionMessage("Progres tontonan belum dapat disimpan."));
  };

  const recordQualifiedView = (sessionId, watchedSeconds, durationSeconds) => {
    if (!video?.id) return;
    api
      .post(`/api/videos/${video.id}/view`, {
        sessionId,
        watchedSeconds,
        durationSeconds,
      })
      .then((response) => {
        if (response.data.counted) {
          setVideo((current) =>
            current ? { ...current, views: response.data.views } : current,
          );
        }
      })
      .catch(() => setActionMessage("Tontonan belum dapat dicatat."));
  };

  const toggleSubscription = async () => {
    if (!localStorage.getItem("token")) {
      setActionMessage("Masuk untuk berlangganan kanal.");
      return;
    }

    const isYoutubeChannel =
      !video?.user_id && Boolean(video?.youtube_channel_id);
    if (!isYoutubeChannel && !video?.user_id) {
      setActionMessage("Kanal ini belum tersedia untuk fitur langganan.");
      return;
    }

    const channelId = isYoutubeChannel
      ? video.youtube_channel_id
      : video.user_id;
    const subscriptionUrl = isYoutubeChannel
      ? `/api/youtube/subscriptions/${channelId}`
      : `/api/subscriptions/${channelId}`;
    setSubscriptionLoading(true);
    try {
      const response = isSubscribed
        ? await api.delete(subscriptionUrl)
        : await api.put(subscriptionUrl);
      setIsSubscribed(response.data.subscribed);
      if (!isYoutubeChannel) {
        setLocalSubscriberCount((count) =>
          Math.max(0, (count || 0) + (response.data.subscribed ? 1 : -1)),
        );
      }
      setActionMessage(
        response.data.subscribed
          ? "Berhasil berlangganan."
          : "Langganan dibatalkan.",
      );
    } catch (requestError) {
      setActionMessage(
        requestError.response?.data?.message || "Langganan gagal diperbarui.",
      );
    } finally {
      setSubscriptionLoading(false);
    }
  };

  const shareVideo = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: video?.title || "Video",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setActionMessage("Tautan video disalin.");
      }
    } catch (shareError) {
      if (shareError.name !== "AbortError") {
        setActionMessage("Tautan video tidak dapat dibagikan.");
      }
    }
  };

  const openPlaylistMenu = async () => {
    if (!localStorage.getItem("token")) {
      setActionMessage("Masuk untuk menyimpan video ke playlist.");
      return;
    }
    try {
      const response = await api.get("/api/playlists");
      setPlaylistOptions(response.data.playlists || []);
      setShowPlaylistMenu(true);
    } catch (requestError) {
      setActionMessage(
        requestError.response?.data?.message || "Playlist gagal dimuat.",
      );
    }
  };

  const saveToPlaylist = async (playlist) => {
    try {
      await api.post(`/api/playlists/${playlist.id}/videos`, {
        videoId: video.id,
      });
      setShowPlaylistMenu(false);
      setActionMessage(`Video ditambahkan ke "${playlist.name}".`);
    } catch (requestError) {
      setActionMessage(
        requestError.response?.data?.message || "Video gagal disimpan.",
      );
    }
  };

  const views = formatViews(video?.youtube_views ?? video?.views);
  const localViews =
    video?.youtube_views != null ? formatViews(video?.views) : null;
  const resumeAt = Number(new URLSearchParams(location.search).get("t")) || 0;
  const canSubscribe =
    (!video?.user_id && video?.youtube_channel_id) ||
    (video?.user_id && Number(video.user_id) !== currentUserId);

  return (
    <Container>
      <Content>
        <VideoWrapper>
          {video?.youtube_video_id ? (
            <>
              <YouTubePlayer
                videoId={video.youtube_video_id}
                startSeconds={resumeAt}
                onProgress={savePlaybackProgress}
                onQualifiedView={recordQualifiedView}
                onError={setPlayerError}
              />
              {playerError && <PlayerStatus role="alert">{playerError}</PlayerStatus>}
            </>
          ) : (
            <PlayerStatus role={videoError ? "alert" : "status"}>
              {videoError || (loading ? "Memuat video..." : "Video tidak tersedia.")}
            </PlayerStatus>
          )}
        </VideoWrapper>

        <Title>{video?.title || (loading ? "Memuat detail video..." : "Video tidak tersedia")}</Title>
        {views && (
          <Info>
            {views}
            {video?.youtube_views != null ? " di YouTube" : ""}
            {localViews ? ` • ${localViews} di clone` : ""}
          </Info>
        )}
        <Details>
          <ChannelContainer>
            <ChannelInfo>
              {video?.channel_avatar ? (
                <ChannelImage
                  src={video.channel_avatar}
                  alt=""
                  loading="lazy"
                />
              ) : (
                <ChannelImagePlaceholder aria-hidden="true" />
              )}
              <ChannelDetails>
                <ChannelName>
                  {video?.channel_name && video?.channel_url ? (
                    <a
                      href={video.channel_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {video.channel_name}
                    </a>
                  ) : (
                    video?.channel_name || "Kanal tidak tersedia"
                  )}
                </ChannelName>
                {video?.channel_subscribers != null && (
                  <SubscriberCount>
                    {Number(video.channel_subscribers).toLocaleString("id-ID")}{" "}
                    subscriber
                  </SubscriberCount>
                )}
                {!video?.channel_subscribers && localSubscriberCount != null && (
                  <SubscriberCount>
                    {localSubscriberCount.toLocaleString("id-ID")} subscriber
                  </SubscriberCount>
                )}
              </ChannelDetails>
            </ChannelInfo>
            {canSubscribe && (
              <SubscribeButton
                type="button"
                $subscribed={isSubscribed}
                aria-pressed={isSubscribed}
                disabled={subscriptionLoading}
                onClick={toggleSubscription}
              >
                {subscriptionLoading
                  ? "Memproses..."
                  : isSubscribed
                    ? "Berlangganan"
                    : "Langganan"}
              </SubscribeButton>
            )}
          </ChannelContainer>
          <ActionContainer>
            {video?.id && (
              <>
                <ActionButton
                  type="button"
                  aria-pressed={reaction === "like"}
                  onClick={() => reactToVideo("like")}
                >
                  {reaction === "like" ? (
                    <ThumbUpIcon />
                  ) : (
                    <ThumbUpOutlinedIcon />
                  )}
                  Suka {reactionCounts.likes ? reactionCounts.likes : ""}
                </ActionButton>
                <ActionButton
                  type="button"
                  aria-label="Tidak suka"
                  aria-pressed={reaction === "dislike"}
                  onClick={() => reactToVideo("dislike")}
                >
                  {reaction === "dislike" ? (
                    <ThumbDownIcon />
                  ) : (
                    <ThumbDownOutlinedIcon />
                  )}
                  {reactionCounts.dislikes || ""}
                </ActionButton>
              </>
            )}
            <ActionButton type="button" onClick={shareVideo}>
              <ShareIcon />
              Bagikan
            </ActionButton>
            {video?.id && (
              <ActionButton type="button" onClick={openPlaylistMenu}>
                Simpan ke playlist
              </ActionButton>
            )}
          </ActionContainer>
        </Details>
        {showPlaylistMenu && (
          <PlaylistMenu aria-label="Pilih playlist">
            {playlistOptions.length ? (
              playlistOptions.map((playlist) => (
                <ActionButton
                  type="button"
                  key={playlist.id}
                  onClick={() => saveToPlaylist(playlist)}
                >
                  {playlist.name}
                </ActionButton>
              ))
            ) : (
              <Message>Buat playlist terlebih dahulu.</Message>
            )}
            <ActionButton
              type="button"
              onClick={() => setShowPlaylistMenu(false)}
            >
              Tutup
            </ActionButton>
          </PlaylistMenu>
        )}
        {actionMessage && <Message role="status">{actionMessage}</Message>}
        <Description>
          {video?.description || "Deskripsi belum tersedia."}
        </Description>
        {!isExternalVideo && id && <Comments videoId={id} />}
      </Content>
      <Recommendation>
        <RecommendationTitle>Video terkait</RecommendationTitle>
        {recommendations.map((item) => (
          <Card key={item.id} video={item} type="sm" />
        ))}
        {!recommendations.length && recommendationError && (
          <Status role="status">{recommendationError}</Status>
        )}
        {!recommendations.length && !recommendationError && !loading && (
          <Status>Tidak ada video terkait saat ini.</Status>
        )}
      </Recommendation>
    </Container>
  );
};

export default Video;
