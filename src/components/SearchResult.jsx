import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api";
import styled from "styled-components";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;

  @media (max-width: 640px) {
    padding: 12px 0;
  }
`;

const VideoCard = styled.div`
  display: flex;
  gap: 16px;
  cursor: pointer;
  min-width: 0;
  &:hover {
    background-color: ${({ theme }) => theme.bgLighter};
    transition: background-color 0.3s;
  }

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 10px;
  }
`;

const Thumbnail = styled.img`
  width: min(360px, 100%);
  aspect-ratio: 16 / 9;
  height: auto;
  flex: 0 0 min(360px, 100%);
  object-fit: cover;
  border-radius: 8px;
`;

const VideoDetails = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
`;

const Title = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0;
  line-height: 1.5;
`;

const Metadata = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.textSoft};
`;

const Description = styled.p`
  font-size: 13px;
  color: ${({ theme }) => theme.textSoft};
  margin: 5px 0 0;
`;

const SearchResults = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const query = new URLSearchParams(location.search).get("q");

    if (query) {
      const fetchVideos = async () => {
        try {
          setLoading(true);
          setError(null);
          const response = await api.get("/api/youtube/search", { params: { q: query } });
          setVideos(response.data.items);
        } catch {
          setError("Terjadi kesalahan saat mengambil data.");
        } finally {
          setLoading(false);
        }
      };

      fetchVideos();
    }
  }, [location.search]);

  if (loading) return <div>Memuat...</div>;
  if (error) return <div>{error}</div>;

  return (
    <Container>
      {videos.map((video) => (
        <VideoCard
          key={video.id.videoId}
          onClick={() =>
            window.open(
              `https://www.youtube.com/watch?v=${video.id.videoId}`,
              "_blank"
            )
          }
        >
          <Thumbnail
            src={video.snippet.thumbnails.high.url}
            alt={video.snippet.title}
          />
          <VideoDetails>
            <Title>{video.snippet.title}</Title>
            <Metadata>
              {video.snippet.channelTitle} • 4.8 rb x ditonton • 2 hari yang
              lalu
            </Metadata>
            <Description>{video.snippet.description}</Description>
          </VideoDetails>
        </VideoCard>
      ))}
    </Container>
  );
};

export default SearchResults;
