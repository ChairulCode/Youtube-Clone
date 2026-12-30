import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import api from "../api";

const Container = styled.div`
  padding: clamp(12px, 3vw, 20px);
  color: ${({ theme }) => theme.text};
`;

const Header = styled.h1`
  margin-bottom: 20px;
  font-size: 24px;
`;

const Group = styled.div`
  margin-bottom: 20px;
`;

const DateHeading = styled.h2`
  margin-bottom: 10px;
  font-size: 18px;
`;

const Video = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
  margin-bottom: 15px;
`;

const VideoLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  min-width: 0;
  color: inherit;
  text-decoration: none;
`;

const Thumbnail = styled.img`
  width: min(200px, 35vw);
  aspect-ratio: 16 / 9;
  flex: 0 0 min(200px, 35vw);
  object-fit: cover;
  border-radius: 5px;
  background: ${({ theme }) => theme.soft};
`;

const Details = styled.div`
  flex: 1;
  min-width: 0;
`;

const Title = styled.h3`
  margin: 0 0 6px;
  overflow-wrap: anywhere;
  font-size: 16px;
`;

const Info = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.textSoft};
  font-size: 14px;
`;

const DeleteButton = styled.button`
  padding: 8px;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
`;

const Message = styled.p`
  color: ${({ theme }) => theme.textSoft};
`;

function formatTime(seconds) {
  const value = Number(seconds) || 0;
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
}

const History = () => {
  const [videos, setVideos] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/api/history")
      .then((response) => {
        if (!active) return;
        setVideos(
          (response.data.history || []).map((video) => {
            const watchedAt = new Date(video.watched_at);
            return {
              ...video,
              date: watchedAt.toLocaleDateString("id-ID"),
            };
          }),
        );
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message || "Riwayat gagal dimuat.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/history/${id}`);
      setVideos((current) => current.filter((video) => video.id !== id));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Riwayat gagal dihapus.",
      );
    }
  };

  const groupedData = videos.reduce((groups, video) => {
    if (!groups[video.date]) groups[video.date] = [];
    groups[video.date].push(video);
    return groups;
  }, {});

  return (
    <Container>
      <Header>Riwayat tontonan</Header>
      {error && <Message role="alert">{error}</Message>}
      {!error && videos.length === 0 && <Message>Belum ada riwayat tontonan.</Message>}
      {Object.entries(groupedData).map(([date, group]) => (
        <Group key={date}>
          <DateHeading>{date}</DateHeading>
          {group.map((video) => (
            <Video key={video.id}>
              <VideoLink
                to={`/video/${video.id}?t=${Number(video.progress_seconds) || 0}`}
              >
                <Thumbnail src={video.thumbnail} alt="" loading="lazy" />
                <Details>
                  <Title>{video.title}</Title>
                  <Info>
                    {video.completed
                      ? "Selesai ditonton"
                      : `Lanjutkan dari ${formatTime(video.progress_seconds)}`}
                    {video.duration_seconds
                      ? ` • ${formatTime(video.duration_seconds)}`
                      : ""}
                  </Info>
                </Details>
              </VideoLink>
              <DeleteButton
                type="button"
                aria-label={`Hapus ${video.title} dari riwayat`}
                onClick={(event) => {
                  event.preventDefault();
                  handleDelete(video.id);
                }}
              >
                Hapus
              </DeleteButton>
            </Video>
          ))}
        </Group>
      ))}
    </Container>
  );
};

export default History;
