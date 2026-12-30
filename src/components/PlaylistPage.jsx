import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import api from "../api";

const Page = styled.div`
  min-height: 100vh;
  padding: 20px;
  color: ${({ theme }) => theme.text};
`;

const Title = styled.h1`
  margin: 0 0 20px;
  font-size: 24px;
`;

const CreateForm = styled.form`
  display: flex;
  gap: 10px;
  margin-bottom: 20px;

  input {
    min-width: 0;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.border};
    border-radius: 8px;
    background: ${({ theme }) => theme.bgLighter};
    color: ${({ theme }) => theme.text};
  }
`;

const Button = styled.button`
  padding: 9px 14px;
  border: 0;
  border-radius: 8px;
  background: ${({ theme }) => theme.soft};
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));
  gap: 16px;
`;

const Card = styled.article`
  overflow: hidden;
  border-radius: 10px;
  background: ${({ theme }) => theme.bgLighter};
`;

const Thumbnail = styled.img`
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  background: ${({ theme }) => theme.soft};
`;

const CardBody = styled.div`
  padding: 12px;
`;

const PlaylistName = styled.h2`
  margin: 0 0 6px;
  font-size: 17px;
`;

const Details = styled.p`
  margin: 0 0 12px;
  color: ${({ theme }) => theme.textSoft};
  font-size: 13px;
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const PlaylistVideos = styled.section`
  grid-column: 1 / -1;
  padding: 16px;
  border-radius: 10px;
  background: ${({ theme }) => theme.bgLighter};
`;

const VideoRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  a {
    flex: 1;
    min-width: 0;
    color: ${({ theme }) => theme.text};
    text-decoration: none;
  }
`;

const Message = styled.p`
  color: ${({ theme }) => theme.textSoft};
`;

const Playlist = () => {
  const [playlists, setPlaylists] = useState([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadPlaylists = async () => {
    const response = await api.get("/api/playlists");
    setPlaylists(response.data.playlists || []);
  };

  useEffect(() => {
    let active = true;
    api
      .get("/api/playlists")
      .then((response) => {
        if (active) setPlaylists(response.data.playlists || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message || "Playlist gagal dimuat.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const createPlaylist = async (event) => {
    event.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      await api.post("/api/playlists", { name });
      setName("");
      await loadPlaylists();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Playlist gagal dibuat.",
      );
    } finally {
      setBusy(false);
    }
  };

  const openPlaylist = async (playlist) => {
    setError("");
    try {
      const response = await api.get(`/api/playlists/${playlist.id}`);
      setSelected(response.data.playlist);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Detail playlist gagal dimuat.",
      );
    }
  };

  const deletePlaylist = async (playlist) => {
    if (!window.confirm(`Hapus playlist "${playlist.name}"?`)) return;
    try {
      await api.delete(`/api/playlists/${playlist.id}`);
      if (selected?.id === playlist.id) setSelected(null);
      await loadPlaylists();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Playlist gagal dihapus.",
      );
    }
  };

  const removeVideo = async (videoId) => {
    if (!selected) return;
    try {
      await api.delete(
        `/api/playlists/${selected.id}/videos/${videoId}`,
      );
      await openPlaylist(selected);
      await loadPlaylists();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Video gagal dihapus dari playlist.",
      );
    }
  };

  const moveVideo = async (index, offset) => {
    if (!selected) return;
    const reordered = [...selected.videos];
    const target = index + offset;
    if (target < 0 || target >= reordered.length) return;
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    try {
      await api.put(`/api/playlists/${selected.id}/videos/order`, {
        videoIds: reordered.map((video) => video.id),
      });
      setSelected({ ...selected, videos: reordered });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Urutan playlist gagal disimpan.",
      );
    }
  };

  return (
    <Page>
      <Title>Playlist</Title>
      <CreateForm onSubmit={createPlaylist}>
        <input
          aria-label="Nama playlist"
          value={name}
          maxLength={255}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nama playlist"
        />
        <Button type="submit" disabled={busy}>
          {busy ? "Menyimpan..." : "Buat playlist"}
        </Button>
      </CreateForm>
      {error && <Message role="alert">{error}</Message>}
      {playlists.length === 0 && !error && (
        <Message>Belum ada playlist. Buat playlist untuk mulai menyimpan video.</Message>
      )}
      <Grid>
        {playlists.map((playlist) => (
          <Card key={playlist.id}>
            {playlist.thumbnail && (
              <Thumbnail src={playlist.thumbnail} alt="" loading="lazy" />
            )}
            <CardBody>
              <PlaylistName>{playlist.name}</PlaylistName>
              <Details>{playlist.video_count || 0} video</Details>
              <Actions>
                <Button type="button" onClick={() => openPlaylist(playlist)}>
                  Lihat video
                </Button>
                <Button type="button" onClick={() => deletePlaylist(playlist)}>
                  Hapus
                </Button>
              </Actions>
            </CardBody>
          </Card>
        ))}
        {selected && (
          <PlaylistVideos>
            <h2>{selected.name}</h2>
            {!selected.videos.length && <Message>Playlist masih kosong.</Message>}
            {selected.videos.map((video, index) => (
              <VideoRow key={video.id}>
                <Link to={`/video/${video.id}`}>{video.title}</Link>
                <Button
                  type="button"
                  aria-label={`Pindahkan ${video.title} ke atas`}
                  disabled={index === 0}
                  onClick={() => moveVideo(index, -1)}
                >
                  ↑
                </Button>
                <Button
                  type="button"
                  aria-label={`Pindahkan ${video.title} ke bawah`}
                  disabled={index === selected.videos.length - 1}
                  onClick={() => moveVideo(index, 1)}
                >
                  ↓
                </Button>
                <Button
                  type="button"
                  onClick={() => removeVideo(video.id)}
                >
                  Hapus
                </Button>
              </VideoRow>
            ))}
          </PlaylistVideos>
        )}
      </Grid>
    </Page>
  );
};

export default Playlist;
