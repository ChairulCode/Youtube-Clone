import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";
import api from "../api";
import { formatPublishedAt, formatViews } from "../utils/videoFormat";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 8px clamp(0px, 2vw, 24px);

  @media (max-width: 640px) {
    padding: 8px 0;
  }
`;

const Heading = styled.h1`
  margin: 0 0 2px;
  color: ${({ theme }) => theme.text};
  font-size: 20px;
  font-weight: 500;
`;

const SortRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 4px;
  color: ${({ theme }) => theme.textSoft};
  font-size: 13px;
`;

const SortSelect = styled.select`
  padding: 7px 10px;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.bgLighter};
  color: ${({ theme }) => theme.text};
  cursor: pointer;
`;

const MoreButton = styled.button`
  align-self: center;
  padding: 10px 18px;
  border: 0;
  border-radius: 20px;
  background: ${({ theme }) => theme.soft};
  color: ${({ theme }) => theme.text};
  cursor: pointer;
`;

const VideoCard = styled(Link)`
  display: flex;
  gap: 16px;
  min-width: 0;
  padding: 8px;
  border-radius: 12px;
  color: inherit;
  transition: background-color 140ms ease;

  &:hover {
    background: ${({ theme }) => theme.bgLighter};
  }

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 10px;
    padding: 0;
  }
`;

const Thumbnail = styled.img`
  width: min(360px, 42%);
  flex: 0 0 min(360px, 42%);
  aspect-ratio: 16 / 9;
  height: auto;
  object-fit: cover;
  border-radius: 10px;
  background: ${({ theme }) => theme.soft};

  @media (max-width: 640px) {
    width: 100%;
    flex-basis: auto;
  }
`;

const VideoDetails = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
  padding: 2px 0;
`;

const Title = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.text};
  font-size: 17px;
  font-weight: 500;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
`;

const Metadata = styled.div`
  color: ${({ theme }) => theme.textSoft};
  font-size: 13px;
`;

const Description = styled.p`
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.textSoft};
  font-size: 13px;
  line-height: 1.5;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;

  @media (max-width: 640px) {
    display: none;
  }
`;

const Status = styled.p`
  padding: 36px 12px;
  color: ${({ theme }) => theme.textSoft};
  text-align: center;
`;

const Skeleton = styled.div`
  display: flex;
  gap: 16px;

  @media (max-width: 640px) {
    flex-direction: column;
  }
`;

const SkeletonThumbnail = styled.div`
  width: min(360px, 42%);
  flex: 0 0 min(360px, 42%);
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  background: ${({ theme }) => theme.soft};
  animation: pulse 1.3s ease-in-out infinite;

  @keyframes pulse {
    50% {
      opacity: 0.55;
    }
  }

  @media (max-width: 640px) {
    width: 100%;
    flex-basis: auto;
  }
`;

const SkeletonText = styled.div`
  width: 60%;
  height: 16px;
  margin-top: 8px;
  border-radius: 6px;
  background: ${({ theme }) => theme.soft};
`;

function mapSearchResult(item) {
  const snippet = item.snippet || {};
  const thumbnails = snippet.thumbnails || {};

  return {
    youtube_video_id: item.id?.videoId,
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

const SearchResults = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortOrder, setSortOrder] = useState("relevance");
  const [categoryId, setCategoryId] = useState("");
  const [nextPageToken, setNextPageToken] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const location = useLocation();
  const query = new URLSearchParams(location.search).get("q")?.trim() || "";

  useEffect(() => {
    const controller = new AbortController();
    if (!query) {
      setVideos([]);
      setError("");
      setLoading(false);
      setNextPageToken(null);
      return () => controller.abort();
    }
    setLoading(true);
    setError("");
    setNextPageToken(null);
    api
      .get("/api/youtube/search", {
        params: {
          q: query,
          order: sortOrder === "newest" ? "date" : "relevance",
          ...(categoryId ? { categoryId } : {}),
        },
        signal: controller.signal,
      })
      .then((response) => {
        if (controller.signal.aborted) return;
        setVideos(Array.isArray(response.data.items) ? response.data.items : []);
        setNextPageToken(response.data.nextPageToken || null);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            requestError.response?.data?.message ||
              "Terjadi kesalahan saat mengambil hasil pencarian.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [categoryId, query, sortOrder]);

  const loadMore = async () => {
    if (!nextPageToken || loadingMore) return;
    setLoadingMore(true);
    try {
      const response = await api.get("/api/youtube/search", {
        params: {
          q: query,
          order: sortOrder === "newest" ? "date" : "relevance",
          pageToken: nextPageToken,
          ...(categoryId ? { categoryId } : {}),
        },
      });
      setVideos((current) => [...current, ...(response.data.items || [])]);
      setNextPageToken(response.data.nextPageToken || null);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Gagal memuat hasil berikutnya.",
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const visibleVideos = videos;

  return (
    <Container>
      {query && <Heading>Hasil untuk “{query}”</Heading>}
      {query && (
        <SortRow>
          <label htmlFor="search-sort">Urutkan:</label>
          <SortSelect
            id="search-sort"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          >
            <option value="relevance">Relevansi</option>
            <option value="newest">Terbaru</option>
          </SortSelect>
          <label htmlFor="search-category">Kategori:</label>
          <SortSelect
            id="search-category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">Semua</option>
            <option value="10">Musik</option>
            <option value="20">Gaming</option>
            <option value="17">Olahraga</option>
            <option value="25">Berita</option>
            <option value="28">Teknologi</option>
          </SortSelect>
        </SortRow>
      )}
      {loading &&
        Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} aria-hidden="true">
            <SkeletonThumbnail />
            <div style={{ flex: 1 }}>
              <SkeletonText />
              <SkeletonText />
            </div>
          </Skeleton>
        ))}
      {!loading && error && <Status role="alert">{error}</Status>}
      {!loading && !error && !query && (
        <Status>Masukkan kata kunci untuk mencari video.</Status>
      )}
      {!loading && !error && query && visibleVideos.length === 0 && (
        <Status>Tidak ada video yang cocok dengan “{query}”.</Status>
      )}
      {!loading &&
        !error &&
        visibleVideos.map((item) => {
          const videoId = item.id?.videoId;
          if (!videoId) return null;

          const video = mapSearchResult(item);
          const publishedAt = formatPublishedAt(video.published_at);
          const to = item.local_video_id
            ? `/video/${item.local_video_id}`
            : `/watch/${videoId}?q=${encodeURIComponent(query)}`;

          return (
            <VideoCard
              key={videoId}
              to={to}
              state={{ video }}
              aria-label={`Tonton ${video.title}`}
            >
              <Thumbnail src={video.thumbnail} alt="" loading="lazy" />
              <VideoDetails>
                <Title>{video.title}</Title>
                <Metadata>
                  {video.channel_name}
                  {item.statistics?.viewCount != null
                    ? ` • ${formatViews(item.statistics.viewCount)}`
                    : ""}
                  {publishedAt ? ` • ${publishedAt}` : ""}
                </Metadata>
                {video.description && <Description>{video.description}</Description>}
              </VideoDetails>
            </VideoCard>
          );
        })}
      {!loading && !error && nextPageToken && (
        <MoreButton type="button" disabled={loadingMore} onClick={loadMore}>
          {loadingMore ? "Memuat..." : "Muat lebih banyak"}
        </MoreButton>
      )}
    </Container>
  );
};

export default SearchResults;
