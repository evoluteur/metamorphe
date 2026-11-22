// Tags of a record: one chip per tag (click: the records w/ the tag),
// and editors add or remove them. Hidden when tags are not available.
import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useEntityTags, useSetTag, useTags } from "dao/queries";
import { i18n_tags as i18n } from "i18n/i18n";
import { evoPath } from "utils/format";
import { useCan } from "utils/session";
import type { RecordId } from "types/api";

import "./Tags.scss";

export interface TagsProps {
  entity: string;
  id: RecordId;
}

const Tags = ({ entity, id }: TagsProps) => {
  const canWrite = useCan("editor");
  const { data: tags, isError } = useTags(entity, id);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const suggestions = useEntityTags(entity, canWrite && adding).data;
  const setTag = useSetTag(entity, id);
  const listId = useId();

  if (isError || !tags || (!tags.length && !canWrite)) {
    return null;
  }

  const change = (tag: string, add: boolean) =>
    setTag.mutate(
      { name: tag, add },
      { onError: (err) => toast.error(err.message) },
    );

  const onAdd = (evt: FormEvent) => {
    evt.preventDefault();
    const tag = name.trim();
    if (tag) {
      change(tag, true);
      setName("");
    }
  };

  const listUrl = (tag: string) =>
    `/${evoPath}/${entity}/list?_tag=${encodeURIComponent(tag)}`;

  return (
    <div className="evo-tags" aria-label={i18n.title}>
      {tags.map((tag) => (
        <span className="evo-tag" key={tag}>
          <Link
            to={listUrl(tag)}
            title={i18n.show.replace("{0}", tag)}
            className="evo-tag-txt"
          >
            {tag}
          </Link>
          {canWrite && (
            <button
              type="button"
              className="evo-tag-x"
              aria-label={i18n.remove.replace("{0}", tag)}
              title={i18n.remove.replace("{0}", tag)}
              disabled={setTag.isPending}
              onClick={() => change(tag, false)}
            >
              ×
            </button>
          )}
        </span>
      ))}
      {canWrite && (
        <form className="evo-tag-add" onSubmit={onAdd}>
          <input
            type="text"
            aria-label={i18n.add}
            placeholder={i18n.placeholder}
            maxLength={50}
            value={name}
            list={listId}
            onFocus={() => setAdding(true)}
            onChange={(evt) => setName(evt.target.value)}
          />
          <datalist id={listId}>
            {suggestions
              ?.filter((s) => !tags.includes(s.name))
              .map((s) => (
                <option key={s.name} value={s.name} />
              ))}
          </datalist>
        </form>
      )}
    </div>
  );
};

export default Tags;
