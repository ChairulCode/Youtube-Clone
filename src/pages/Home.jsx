import { useEffect, useState } from "react";
import styled from "styled-components";
import Swal from "sweetalert2";
import Card from "../components/Card";
import api from "../api";

const Container = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
`;

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [youtubeMetadataConfigured, setYoutubeMetadataConfigured] = useState(true);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");

    if (isLoggedIn === "true") {
      Swal.fire({
        title: "Berhasil Masuk",
        text: "Halo, selamat datang di YouTube Clone!",
        icon: "success",
        position: "center",
        confirmButtonText: "OK",
        showConfirmButton: true,
        backdrop: true,
      });

      localStorage.removeItem("isLoggedIn");
    }

    let seenVideoIds = [];
    try {
      const savedVideoIds = JSON.parse(
        localStorage.getItem("youtubeCloneSeenVideos") || "[]"
      );
      if (Array.isArray(savedVideoIds)) {
        seenVideoIds = savedVideoIds.filter(
          (id) => Number.isSafeInteger(id) && id > 0
        );
      }
    } catch {
      localStorage.removeItem("youtubeCloneSeenVideos");
    }

    const fetchVideos = (excludedIds) =>
      api.get("/api/videos", {
        params: {
          limit: 10,
          exclude: excludedIds.join(","),
          t: Date.now(),
        },
      });

    fetchVideos(seenVideoIds)
      .then(async (response) => {
        setYoutubeMetadataConfigured(response.data.youtubeMetadataConfigured);
        let nextVideos = response.data.videos;

        if (nextVideos.length === 0 && seenVideoIds.length > 0) {
          localStorage.removeItem("youtubeCloneSeenVideos");
          seenVideoIds = [];
          const restartedFeed = await fetchVideos(seenVideoIds);
          nextVideos = restartedFeed.data.videos;
        }

        const seenIds = new Set([
          ...seenVideoIds,
          ...nextVideos.map((video) => video.id),
        ]);
        localStorage.setItem(
          "youtubeCloneSeenVideos",
          JSON.stringify([...seenIds])
        );
        setVideos(nextVideos);
      })
      .catch(() => setError("Gagal memuat video. Coba refresh halaman."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Container>
      {!loading && !error && !youtubeMetadataConfigured && (
        <p style={{ gridColumn: "1 / -1" }}>
          Isi YOUTUBE_API_KEY di backend/.env agar nama dan foto profil kanal diambil dari YouTube.
        </p>
      )}
      {videos.map((video) => (
        <Card key={video.id} video={video} />
      ))}
      {!loading && !error && videos.length === 0 && (
        <p>Belum ada video yang tersedia saat ini.</p>
      )}
      {error && <p>{error}</p>}
    </Container>
  );
};

export default Home;
