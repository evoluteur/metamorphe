// @metamorphe/ui :: /views/one/shared/Comments.tsx

// Comments on a record (list, add, delete): panel of the Browse and Edit views.
// Who can see the record can read and add comments; authors and admins can
// delete them.

// https://github.com/evoluteur/metamorphe
// (c) 2026 Olivier Giulieri

import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import {
  useAddComment,
  useComments,
  useDeleteComment,
  useUpdateComment,
} from "dao/queries";
import { i18n_actions, i18n_comments as i18n } from "i18n/i18n";
import { datetimeString, relativeTimeString, toRecordId } from "utils/format";
import { useSession } from "utils/session";
import Alert from "components/ui/Alert/Alert";
import Button from "components/ui/Button/Button";
import Icon from "components/ui/Icon/Icon";
import Modal from "components/ui/Modal/Modal";
import Panel from "components/ui/Panel/Panel";
import type { RecordComment } from "types/api";

import "./Comments.scss";

export interface CommentsProps {
  /** Object (model id) of the record */
  entity: string;
  /** Record id */
  id: string | number;
}

const Comments = ({ entity, id: idProp }: CommentsProps) => {
  // - same id (and query key) as the view header's count of comments
  const id = toRecordId(String(idProp));
  const { data: comments = [], isLoading, error } = useComments(entity, id);
  const addComment = useAddComment(entity, id);
  const updateComment = useUpdateComment(entity, id);
  const deleteComment = useDeleteComment(entity, id);
  const { authEnabled, user } = useSession();
  const [text, setText] = useState("");
  const [toDelete, setToDelete] = useState<RecordComment | null>(null);
  // - comment being edited (id) and its new text
  const [editing, setEditing] = useState<{ id: number; text: string } | null>(
    null,
  );
  const canComment = !authEnabled || !!user;
  // - no comments: the form is hidden until asked for (on this record)
  const [formFor, setFormFor] = useState<typeof id | null>(null);
  const formOpen = formFor === id;
  const isEmpty = !isLoading && !error && comments.length === 0;
  const showForm = !isLoading && (!isEmpty || formOpen);

  const onSubmit = (evt: FormEvent) => {
    evt.preventDefault();
    const body = text.trim();
    if (!body) return;
    addComment.mutate(body, {
      onSuccess: () => {
        setText("");
        setFormFor(null);
      },
      onError: (err) => toast.error(err.message),
    });
  };

  const onSaveEdit = (evt: FormEvent) => {
    evt.preventDefault();
    const body = editing?.text.trim();
    if (!editing || !body) return;
    updateComment.mutate(
      { commentId: editing.id, body },
      {
        onSuccess: () => {
          setEditing(null);
          toast.success(i18n.edited1);
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const onDelete = () => {
    const c = toDelete;
    setToDelete(null);
    if (!c) return;
    deleteComment.mutate(c.id, {
      onSuccess: () => toast.success(i18n.deleted),
      onError: (err) => toast.error(err.message),
    });
  };

  return (
    <Panel className="evo-comments">
      <div className="evo-comments-body">
        {error && <Alert message={error.message} />}
        {isEmpty && (
          <p className="evo-comments-empty">
            {i18n.empty}
            {canComment && (
              <>
                {" "}
                <button
                  type="button"
                  className="evo-comments-add"
                  aria-expanded={formOpen}
                  // - keep the focus in the form: w/o it the form shrinks,
                  //   the page may scroll, and the click misses the link
                  onMouseDown={(evt) => evt.preventDefault()}
                  onClick={() => setFormFor(formOpen ? null : id)}
                >
                  {i18n.addFirst}
                </button>
              </>
            )}
          </p>
        )}
        {comments.length > 0 && (
          <p className="evo-comments-empty evo-comments-count">
            <Icon
              name={comments.length === 1 ? "comment" : "comments"}
              theme="none"
            />
            {comments.length === 1
              ? i18n.count1
              : i18n.count.replace("{0}", String(comments.length))}
          </p>
        )}
        {comments.length > 0 && (
          <ul className="evo-comments-list">
            {comments.map((c) => (
              <li key={c.id} data-testid="comment">
                <div className="evo-comment-head">
                  <strong>{c.author || i18n.anonymous}</strong>
                  {c.created_at && (
                    <time
                      dateTime={String(c.created_at)}
                      title={datetimeString(c.created_at)}
                    >
                      {relativeTimeString(c.created_at)}
                    </time>
                  )}
                  {c.edited_at && (
                    <span
                      className="evo-comment-edited"
                      title={i18n.editedAt.replace(
                        "{0}",
                        datetimeString(c.edited_at),
                      )}
                    >
                      ({i18n.edited})
                    </span>
                  )}
                  {c.can_edit && editing?.id !== c.id && (
                    <Icon
                      name="edit"
                      size="small"
                      className="evo-comment-edit"
                      tooltip={i18n.edit1}
                      onClick={() => setEditing({ id: c.id, text: c.body })}
                    />
                  )}
                  {c.can_delete && (
                    <Icon
                      name="delete"
                      size="small"
                      tooltip={i18n.delete1}
                      onClick={() => setToDelete(c)}
                    />
                  )}
                </div>
                {editing?.id === c.id ? (
                  <form className="evo-comments-form" onSubmit={onSaveEdit}>
                    <textarea
                      className="form-control"
                      value={editing.text}
                      onChange={(evt) =>
                        setEditing({ id: c.id, text: evt.target.value })
                      }
                      aria-label={i18n.edit1}
                      rows={3}
                      maxLength={2000}
                      autoFocus
                    />
                    <div className="evo-comments-btns">
                      <button
                        type="button"
                        className="btn btn-default"
                        onClick={() => setEditing(null)}
                      >
                        {i18n_actions.cancel}
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={
                          !editing.text.trim() || updateComment.isPending
                        }
                      >
                        {i18n.save}
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="evo-comment-body">{c.body}</p>
                )}
              </li>
            ))}
          </ul>
        )}
        {canComment && showForm && (
          <form
            className="evo-comments-form evo-comments-form-new"
            onSubmit={onSubmit}
          >
            <textarea
              className={
                "form-control evo-comment-new" + (text ? " has-text" : "")
              }
              value={text}
              onChange={(evt) => setText(evt.target.value)}
              placeholder={i18n.placeholder}
              aria-label={i18n.placeholder}
              rows={1}
              maxLength={2000}
              autoFocus={formOpen}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!text.trim() || addComment.isPending}
            >
              {i18n.add}
            </button>
          </form>
        )}
        {!canComment && (
          <p className="evo-comments-empty">{i18n.loginToComment}</p>
        )}
      </div>
      <Modal
        isOpen={!!toDelete}
        onClose={() => setToDelete(null)}
        title={i18n.delete1}
        width={360}
        footer={
          <>
            <Button
              label={i18n_actions.cancel}
              onClick={() => setToDelete(null)}
            />
            <Button type="primary" label={i18n_actions.ok} onClick={onDelete} />
          </>
        }
      >
        {i18n.deleteConfirmation}
      </Modal>
    </Panel>
  );
};

export default Comments;
