import { useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { formatPublishedAt, formatViews } from "../utils/videoFormat";
import {
  getChannelUrl,
  isKnownPlaceholderThumbnail,
  isLowResolutionYoutubePlaceholder,
} from "../utils/videoMedia";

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
  position: relative;
  display: block;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  background-color: #18132a;
`;

const Img = styled.img`
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform 180ms ease;

  ${ThumbnailLink}:hover & {
    transform: scale(1.03);
  }
`;

const ThumbnailFallback = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  padding: clamp(14px, 5%, 22px);
  overflow: hidden;
  color: #fff;
  background:
    radial-gradient(ellipse at 82% 18%, rgb(255 255 255 / 18%), transparent 32%),
    linear-gradient(135deg, #28134b 0%, #70275f 52%, #d34b49 100%);

  &::before {
    position: absolute;
    top: -38%;
    right: -9%;
    width: 58%;
    aspect-ratio: 1;
    border: 1px solid rgb(255 255 255 / 18%);
    border-radius: 50%;
    box-shadow: 0 0 0 18px rgb(255 255 255 / 4%),
      0 0 0 38px rgb(255 255 255 / 4%);
    content: "";
  }
`;

const FallbackTitle = styled.span`
  position: relative;
  z-index: 1;
  max-width: 82%;
  overflow: hidden;
  font-size: clamp(13px, 3.2vw, 18px);
  font-weight: 650;
  line-height: 1.25;
  text-overflow: ellipsis;
  text-shadow: 0 1px 8px rgb(0 0 0 / 30%);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

const PlayTreatment = styled.span`
  position: absolute;
  z-index: 1;
  top: 50%;
  left: 50%;
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 42%);
  border-radius: 50%;
  background: rgb(17 12 26 / 40%);
  box-shadow: 0 4px 16px rgb(0 0 0 / 20%);
  transform: translate(-50%, -50%);

  &::after {
    width: 0;
    height: 0;
    margin-left: 3px;
    border-top: 7px solid transparent;
    border-bottom: 7px solid transparent;
    border-left: 11px solid #fff;
    content: "";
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
  position: relative;
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(145deg, #6b5b95, #bd6475);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 18%);

  &::before {
    position: absolute;
    top: 8px;
    width: 13px;
    height: 13px;
    border: 2px solid currentColor;
    border-radius: 50%;
    content: "";
  }

  &::after {
    position: absolute;
    bottom: 6px;
    width: 20px;
    height: 9px;
    border: 2px solid currentColor;
    border-bottom: 0;
    border-radius: 12px 12px 0 0;
    content: "";
  }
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

const Card = ({ video, type = "md", onThumbnailUnavailable }) => {
  const [failedThumbnail, setFailedThumbnail] = useState(null);
  const [failedAvatar, setFailedAvatar] = useState(null);
  if (!video) return null;

  const to = video.id ? `/video/${video.id}` : "/";
  const thumbnail = video.thumbnail?.trim() || "";
  const channelUrl = getChannelUrl(video);
  const views = formatViews(video.youtube_views ?? video.views);
  const publishedAt = formatPublishedAt(video.published_at || video.created_at);

  return (
    <Container $small={type === "sm"}>
      <ThumbnailLink to={to} aria-label={`Tonton ${video.title || "video"}`}>
        {thumbnail &&
        !isKnownPlaceholderThumbnail(thumbnail) &&
        failedThumbnail !== thumbnail ? (
          <Img
            src={thumbnail}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => {
              setFailedThumbnail(thumbnail);
              if (video.youtube_video_id) {
                onThumbnailUnavailable?.(video.id);
              }
            }}
            onLoad={(event) => {
              if (
                isLowResolutionYoutubePlaceholder(
                  thumbnail,
                  event.currentTarget.naturalWidth
                )
              ) {
                setFailedThumbnail(thumbnail);
              }
            }}
          />
        ) : (
          <ThumbnailFallback aria-hidden="true">
            <FallbackTitle>
              {video.title || "Video"}
            </FallbackTitle>
            <PlayTreatment />
          </ThumbnailFallback>
        )}
      </ThumbnailLink>
      <Details $small={type === "sm"}>
        {type !== "sm" &&
        video.channel_avatar &&
        failedAvatar !== video.channel_avatar ? (
          channelUrl ? (
            <ChannelLink
              href={channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Buka kanal ${video.channel_name || ""}`}
            >
              <ChannelImg
                src={video.channel_avatar}
                alt=""
                loading="lazy"
                onError={() => setFailedAvatar(video.channel_avatar)}
              />
            </ChannelLink>
          ) : (
            <ChannelImg
              src={video.channel_avatar}
              alt=""
              loading="lazy"
              onError={() => setFailedAvatar(video.channel_avatar)}
            />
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
            {video.channel_name && channelUrl ? (
              <ChannelLink
                href={channelUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {video.channel_name}
              </ChannelLink>
            ) : (
              video.channel_name || "Kanal tidak tersedia"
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
    youtube_video_id: PropTypes.string,
    channel_name: PropTypes.string,
    channel_url: PropTypes.string,
    channel_avatar: PropTypes.string,
    youtube_channel_id: PropTypes.string,
    channel_subscribers: PropTypes.string,
    views: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    youtube_views: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    published_at: PropTypes.string,
    created_at: PropTypes.string,
  }),
  type: PropTypes.oneOf(["sm", "md"]),
  onThumbnailUnavailable: PropTypes.func,
};

export default Card;
