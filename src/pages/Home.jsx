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

const LoadMore = styled.button`
  grid-column: 1 / -1;
  justify-self: center;
  padding: 10px 18px;
  border: 0;
  border-radius: 20px;
  background: ${({ theme }) => theme.soft};
  color: ${({ theme }) => theme.text};
  cursor: pointer;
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
  { label: "Semua", value: "" },
  { label: "Musik", value: "music" },
  { label: "Gaming", value: "gaming" },
  { label: "Olahraga", value: "sports" },
  { label: "Berita", value: "news" },
  { label: "Teknologi", value: "technology" },
];

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [nextCursor, setNextCursor] = useState(null);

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
  }, []);

  useEffect(() => {
    let active = true;
    setVideos([]);
    setNextCursor(null);
    setLoading(true);
    setError("");
    const category = categories.find((item) => item.label === activeCategory)?.value;
    api
      .get("/api/videos", {
        params: { limit: 12, ...(category ? { category } : {}) },
      })
      .then((response) => {
        if (!active) return;
        setVideos(response.data.videos || []);
        setNextCursor(response.data.nextCursor || null);
      })
      .catch(() => {
        if (active) setError("Gagal memuat video. Coba refresh halaman.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeCategory]);

  const loadMore = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const category = categories.find((item) => item.label === activeCategory)?.value;
      const response = await api.get("/api/videos", {
        params: {
          limit: 12,
          cursor: nextCursor,
          ...(category ? { category } : {}),
        },
      });
      setVideos((current) => [...current, ...(response.data.videos || [])]);
      setNextCursor(response.data.nextCursor || null);
    } catch {
      setError("Gagal memuat video berikutnya. Coba lagi.");
    } finally {
      setLoadingMore(false);
    }
  };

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
          videos.map((video) => (
            <Card
              key={video.id}
              video={video}
              onThumbnailUnavailable={(videoId) =>
                setVideos((current) =>
                  current.filter((item) => item.id !== videoId)
                )
              }
            />
          ))}
        {!loading && !error && videos.length === 0 && (
          <Status>Belum ada video yang tersedia saat ini.</Status>
        )}
        {error && <Status role="alert">{error}</Status>}
        {!loading && videos.length > 0 && nextCursor && (
          <LoadMore type="button" disabled={loadingMore} onClick={loadMore}>
            {loadingMore ? "Memuat..." : "Muat lebih banyak"}
          </LoadMore>
        )}
      </Container>
    </>
  );
};

export default Home;
