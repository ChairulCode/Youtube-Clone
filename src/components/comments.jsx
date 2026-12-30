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
  const [nextCursor, setNextCursor] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadComments = async (cursor = null, append = false) => {
    const response = await api.get(`/api/videos/${videoId}/comments`, {
      params: { limit: 20, ...(cursor ? { cursor } : {}) },
    });
    const nextComments = response.data.comments || [];
    setComments((current) =>
      append ? [...current, ...nextComments] : nextComments,
    );
    setNextCursor(response.data.nextCursor || null);
  };

  useEffect(() => {
    if (!videoId) return;
    let active = true;
    api
      .get(`/api/videos/${videoId}/comments`, { params: { limit: 20 } })
      .then((response) => {
        if (!active) return;
        setComments(response.data.comments || []);
        setNextCursor(response.data.nextCursor || null);
      })
      .catch(() => {
        if (active) setError("Komentar belum dapat dimuat.");
      });
    return () => {
      active = false;
    };
  }, [videoId]);

  const submitComment = async (event) => {
    event.preventDefault();
    if (!content.trim()) return;
    setBusy(true);
    try {
      await api.post(`/api/videos/${videoId}/comments`, {
        content,
        ...(replyTo ? { parentId: replyTo.id } : {}),
      });
      setContent("");
      setReplyTo(null);
      setError("");
      await loadComments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Komentar gagal dikirim.");
    } finally {
      setBusy(false);
    }
  };

  const updateComment = async (event) => {
    event.preventDefault();
    if (!editing?.content.trim()) return;
    setBusy(true);
    try {
      await api.put(`/api/comments/${editing.id}`, { content: editing.content });
      setEditing(null);
      await loadComments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Komentar gagal diperbarui.");
    } finally {
      setBusy(false);
    }
  };

  const deleteComment = async (comment) => {
    if (!window.confirm("Hapus komentar ini?")) return;
    try {
      await api.delete(`/api/comments/${comment.id}`);
      await loadComments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Komentar gagal dihapus.");
    }
  };

  const reportComment = async (comment) => {
    try {
      await api.post(`/api/comments/${comment.id}/report`, { reason: "other" });
      setError("Laporan komentar berhasil dikirim.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Laporan gagal dikirim.");
    }
  };

  const loadMore = async () => {
    try {
      await loadComments(nextCursor, true);
    } catch {
      setError("Komentar berikutnya gagal dimuat.");
    }
  };

  return (
    <Container>
      <h2>Komentar</h2>
      <NewComment as="form" onSubmit={submitComment}>
        <Avatar
          src="https://avatar.iran.liara.run/public/8"
          alt="User Avatar"
        />
        <Input
          aria-label="Tulis komentar"
          placeholder={replyTo ? `Balas komentar ${replyTo.name}` : "Tulis komentar..."}
          value={content}
          maxLength={1000}
          onChange={(event) => setContent(event.target.value)}
        />
        <button type="submit" disabled={busy}>Kirim</button>
      </NewComment>
      {replyTo && (
        <button type="button" onClick={() => setReplyTo(null)}>
          Batal membalas
        </button>
      )}
      {error && <p>{error}</p>}
      {editing && (
        <form onSubmit={updateComment}>
          <Input
            aria-label="Edit komentar"
            value={editing.content}
            maxLength={1000}
            onChange={(event) =>
              setEditing((current) => ({ ...current, content: event.target.value }))
            }
          />
          <button type="submit" disabled={busy}>Simpan</button>
          <button type="button" onClick={() => setEditing(null)}>Batal</button>
        </form>
      )}
      {comments.map((comment) => (
        <div key={comment.id}>
          <Comment
            comment={comment}
            onReply={(item) =>
              setReplyTo({ id: item.parent_id || item.id, name: item.name })
            }
            onEdit={(item) => setEditing({ id: item.id, content: item.content })}
            onDelete={deleteComment}
            onReport={reportComment}
          />
          {comment.replies?.map((reply) => (
            <div key={reply.id} style={{ marginLeft: "42px" }}>
              <Comment
                comment={reply}
                onReply={(item) =>
                  setReplyTo({ id: item.parent_id || item.id, name: item.name })
                }
                onEdit={(item) => setEditing({ id: item.id, content: item.content })}
                onDelete={deleteComment}
                onReport={reportComment}
              />
            </div>
          ))}
          {comment.reply_count > (comment.replies?.length || 0) && (
            <p>{comment.reply_count} balasan</p>
          )}
        </div>
      ))}
      {nextCursor && (
        <button type="button" onClick={loadMore}>
          Muat komentar lainnya
        </button>
      )}
    </Container>
  );
};

Comments.propTypes = {
  videoId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default Comments;
