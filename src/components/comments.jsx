import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import Comment from "./comment";
import api from "../api";

const Container = styled.div`
  padding: 10px;
`;

const NewComment = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 15px;
`;

const Avatar = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
`;

const Input = styled.input`
  padding: 8px;
  border-bottom: 1px solid ${({ theme }) => theme.soft};
  background-color: transparent !important;
  width: 100%;

  &:focus-visible {
    border-bottom-color: ${({ theme }) => theme.accent};
  }
`;
export const Comments = ({ videoId }) => {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!videoId) return;
    api.get(`/api/videos/${videoId}/comments`)
      .then((response) => setComments(response.data.comments))
      .catch(() => setComments([]));
  }, [videoId]);

  const submitComment = async (event) => {
    event.preventDefault();
    if (!content.trim()) return;
    try {
      await api.post(`/api/videos/${videoId}/comments`, { content });
      setContent("");
      setError("");
      const response = await api.get(`/api/videos/${videoId}/comments`);
      setComments(response.data.comments);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Sign in to add a comment.");
    }
  };

  return (
    <Container>
      <NewComment as="form" onSubmit={submitComment}>
        <Avatar
          src="https://avatar.iran.liara.run/public/8"
          alt="User Avatar"
        />
        <Input
          aria-label="Tulis komentar"
          placeholder="Add a comment..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
        <button type="submit">Post</button>
      </NewComment>
      {error && <p>{error}</p>}
      {comments.length > 0
        ? comments.map((comment) => <Comment key={comment.id} comment={comment} />)
        : null}
    </Container>
  );
};

Comments.propTypes = {
  videoId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default Comments;
