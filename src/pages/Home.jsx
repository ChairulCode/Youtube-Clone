import { useEffect, useState } from "react";
import styled from "styled-components";
import Swal from "sweetalert2";
import Card from "../components/Card";
import api from "../api";

const Container = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  column-gap: clamp(14px, 1.5vw, 22px);
  row-gap: 4px;
  align-items: start;
`;

const Categories = styled.div`
  display: flex;
  gap: 12px;
  overflow-x: auto;
  margin: 0 0 22px;
  padding: 2px 0 10px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Category = styled.button`
  flex: 0 0 auto;
  padding: 8px 13px;
  border-radius: 8px;
  background: ${({ $active, theme }) => ($active ? theme.text : theme.soft)};
  color: ${({ $active, theme }) => ($active ? theme.bgLighter : theme.text)};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms ease;

  &:hover {
    background: ${({ $active, theme }) =>
      $active ? theme.textSoft : theme.border};
  }
`;

const Status = styled.p`
  grid-column: 1 / -1;
  padding: 32px 12px;
  color: ${({ theme }) => theme.textSoft};
  text-align: center;
`;

const Skeleton = styled.div`
  min-width: 0;
  margin-bottom: 16px;
`;

const SkeletonThumb = styled.div`
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  background: ${({ theme }) => theme.soft};
  animation: pulse 1.3s ease-in-out infinite;

  @keyframes pulse {
    50% {
      opacity: 0.55;
    }
  }
`;

const SkeletonLine = styled.div`
  height: ${({ $wide }) => ($wide ? "16px" : "12px")};
  width: ${({ $wide }) => ($wide ? "76%" : "48%")};
  margin: 14px 0 8px 52px;
  border-radius: 6px;
  background: ${({ theme }) => theme.soft};
`;

const categories = [
  { label: "Semua", keywords: [] },
  { label: "Musik", keywords: ["music", "musik", "song", "lagu", "official"] },
  { label: "Gaming", keywords: ["gaming", "game", "genshin", "ps5", "pc "] },
  { label: "Olahraga", keywords: ["football", "sport", "highlight", "juventus", "real madrid"] },
  { label: "Berita", keywords: ["news", "berita", "politik", "prabowo", "putin"] },
  { label: "Teknologi", keywords: ["javascript", "html", "css", "react", "node", "express", "mysql", "tutorial"] },
];

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("Semua");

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
        localStorage.getItem("youtubeCloneSeenVideos") || "[]",
      );
      if (Array.isArray(savedVideoIds)) {
        seenVideoIds = savedVideoIds.filter(
          (id) => Number.isSafeInteger(id) && id > 0,
        );
      }
    } catch {
      localStorage.removeItem("youtubeCloneSeenVideos");
    }

    const fetchVideos = (excludedIds) =>
      api.get("/api/videos", {
        params: {
          limit: 100,
          exclude: excludedIds.join(","),
          t: Date.now(),
        },
      });

    let active = true;
    const loadVideos = async () => {
      try {
        let response = await fetchVideos(seenVideoIds);
        let nextVideos = response.data.videos || [];

        if (nextVideos.length === 0 && seenVideoIds.length > 0) {
          localStorage.removeItem("youtubeCloneSeenVideos");
          seenVideoIds = [];
          response = await fetchVideos(seenVideoIds);
          nextVideos = response.data.videos || [];
        }

        if (!active) return;
        const seenIds = new Set([
          ...seenVideoIds,
          ...nextVideos.map((video) => video.id),
        ]);
        localStorage.setItem(
          "youtubeCloneSeenVideos",
          JSON.stringify([...seenIds]),
        );
        setVideos(nextVideos);
      } catch {
        if (active) setError("Gagal memuat video. Coba refresh halaman.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadVideos();
    return () => {
      active = false;
    };
  }, []);

  const selectedCategory = categories.find(
    (category) => category.label === activeCategory,
  );
  const filteredVideos =
    activeCategory === "Semua"
      ? videos
      : videos.filter((video) => {
          const text = `${video.title || ""} ${video.description || ""} ${
            video.channel_name || ""
          }`.toLocaleLowerCase("id-ID");
          return selectedCategory.keywords.some((keyword) =>
            text.includes(keyword),
          );
        });

  return (
    <>
      <Categories aria-label="Filter kategori video">
        {categories.map((category) => (
          <Category
            key={category.label}
            type="button"
            $active={activeCategory === category.label}
            aria-pressed={activeCategory === category.label}
            onClick={() => setActiveCategory(category.label)}
          >
            {category.label}
          </Category>
        ))}
      </Categories>
      <Container aria-busy={loading}>
        {loading &&
          Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} aria-hidden="true">
              <SkeletonThumb />
              <SkeletonLine $wide />
              <SkeletonLine />
            </Skeleton>
          ))}
        {!loading &&
          !error &&
          filteredVideos.map((video) => (
            <Card key={video.id} video={video} />
          ))}
        {!loading && !error && videos.length === 0 && (
          <Status>Belum ada video yang tersedia saat ini.</Status>
        )}
        {!loading && !error && videos.length > 0 && filteredVideos.length === 0 && (
          <Status>Tidak ada video dalam kategori ini.</Status>
        )}
        {error && <Status role="alert">{error}</Status>}
      </Container>
    </>
  );
};

export default Home;
