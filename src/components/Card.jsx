import PropTypes from "prop-types";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { formatPublishedAt, formatViews } from "../utils/videoFormat";

const Container = styled.article`
  min-width: 0;
  width: ${({ $small }) => ($small ? "100%" : "min(360px, 100%)")};
  margin-bottom: ${({ $small }) => ($small ? "12px" : "16px")};

  ${({ $small }) =>
    $small &&
    `
      display: grid;
      grid-template-columns: minmax(0, 42%) minmax(0, 1fr);
      align-items: start;
      gap: 12px;
    `}
`;

const ThumbnailLink = styled(Link)`
  display: block;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  background-color: ${({ theme }) => theme.soft};
`;

const Img = styled.img`
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform 180ms ease;

  ${ThumbnailLink}:hover & {
    transform: scale(1.03);
  }
`;

const Details = styled.div`
  display: flex;
  min-width: 0;
  margin-top: ${({ $small }) => ($small ? "0" : "12px")};
  gap: 12px;
`;

const ChannelImg = styled.img`
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  border-radius: 50%;
  background-color: #999;
  object-fit: cover;
`;

const ChannelPlaceholder = styled.div`
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.soft};
`;

const ChannelLink = styled.a`
  color: inherit;
  text-decoration: none;
`;

const Texts = styled.div`
  min-width: 0;
`;
const Title = styled.h3`
  font-size: 15px;
  line-height: 1.4;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
`;
const ChannelName = styled.h2`
  font-size: 13px;
  font-weight: 400;
  color: ${({ theme }) => theme.textSoft};
  margin: 5px 0 2px;
`;
const Info = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.textSoft};

  span + span::before {
    content: " • ";
    margin: 0 3px;
  }
`;

const Card = ({ video, type = "md" }) => {
  if (!video) return null;

  const to = video.id ? `/video/${video.id}` : "/";
  const views = formatViews(video.youtube_views ?? video.views);
  const publishedAt = formatPublishedAt(video.published_at || video.created_at);

  return (
    <Container $small={type === "sm"}>
      <ThumbnailLink to={to} aria-label={`Tonton ${video.title || "video"}`}>
        {video.thumbnail && (
          <Img
            src={video.thumbnail}
            alt=""
            loading="lazy"
            decoding="async"
          />
        )}
      </ThumbnailLink>
      <Details $small={type === "sm"}>
        {type !== "sm" && video.channel_avatar ? (
          video.channel_url ? (
            <ChannelLink
              href={video.channel_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Buka kanal ${video.channel_name || ""}`}
            >
              <ChannelImg src={video.channel_avatar} alt="" loading="lazy" />
            </ChannelLink>
          ) : (
            <ChannelImg src={video.channel_avatar} alt="" loading="lazy" />
          )
        ) : type !== "sm" ? (
          <ChannelPlaceholder aria-hidden="true" />
        ) : null}
        <Texts>
          <Title>
            <Link to={to} style={{ color: "inherit" }}>
              {video.title || "Judul video belum tersedia"}
            </Link>
          </Title>
          <ChannelName>
            {video.channel_name && video.channel_url ? (
              <ChannelLink
                href={video.channel_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {video.channel_name}
              </ChannelLink>
            ) : (
              video.channel_name || "Profil kanal tidak tersedia"
            )}
          </ChannelName>
          {(views || publishedAt) && (
            <Info>
              {views && <span>{views}</span>}
              {publishedAt && <span>{publishedAt}</span>}
            </Info>
          )}
        </Texts>
      </Details>
    </Container>
  );
};

Card.propTypes = {
  video: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    title: PropTypes.string,
    thumbnail: PropTypes.string,
    channel_name: PropTypes.string,
    channel_url: PropTypes.string,
    channel_avatar: PropTypes.string,
    channel_subscribers: PropTypes.string,
    views: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    youtube_views: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    published_at: PropTypes.string,
    created_at: PropTypes.string,
  }),
  type: PropTypes.oneOf(["sm", "md"]),
};

export default Card;
