import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";
import api from "../api";
import { formatPublishedAt } from "../utils/videoFormat";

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
    embed_id: item.id?.videoId,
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
  };
}

const SearchResults = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortOrder, setSortOrder] = useState("relevance");
  const location = useLocation();
  const query = new URLSearchParams(location.search).get("q")?.trim() || "";

  useEffect(() => {
    const controller = new AbortController();

    if (!query) {
      setVideos([]);
      setError("");
      setLoading(false);
      return () => controller.abort();
    }

    const fetchVideos = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/api/youtube/search", {
          params: { q: query },
          signal: controller.signal,
        });
        setVideos(Array.isArray(response.data.items) ? response.data.items : []);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(
            requestError.response?.data?.message ||
              "Terjadi kesalahan saat mengambil hasil pencarian.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchVideos();
    return () => controller.abort();
  }, [query]);

  const visibleVideos = useMemo(() => {
    if (sortOrder === "relevance") return videos;
    return [...videos].sort(
      (first, second) =>
        new Date(second.snippet?.publishedAt || 0) -
        new Date(first.snippet?.publishedAt || 0),
    );
  }, [sortOrder, videos]);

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

          return (
            <VideoCard
              key={videoId}
              to={`/watch/${videoId}?q=${encodeURIComponent(query)}`}
              state={{ video }}
              aria-label={`Tonton ${video.title}`}
            >
              <Thumbnail src={video.thumbnail} alt="" loading="lazy" />
              <VideoDetails>
                <Title>{video.title}</Title>
                <Metadata>
                  {video.channel_name}
                  {publishedAt ? ` • ${publishedAt}` : ""}
                </Metadata>
                {video.description && <Description>{video.description}</Description>}
              </VideoDetails>
            </VideoCard>
          );
        })}
    </Container>
  );
};

export default SearchResults;
