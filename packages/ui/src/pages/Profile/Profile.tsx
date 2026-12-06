// Profile of the user logged in: name, about, links (home page, LinkedIn,
// GitHub). Saved w/ the user (table "evol_user"): "auth/me/profile" and
// "PATCH auth/me".
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { i18n_prefs as i18n } from "i18n/i18n";
import { useMyProfile, useUpdateMe } from "dao/queries";
import { useSession } from "utils/session";
import Spinner from "components/ui/Spinner/Spinner";
import Alert from "components/ui/Alert/Alert";
import type { MyProfile } from "types/api";

import "pages/Preferences/Preferences.scss";

// - fields of the profile form (text inputs, and "profile": a text area)
const profileFields: {
  id: keyof MyProfile;
  label: string;
  type: "text" | "url" | "area";
  /** Shown, not changed (the name: by an admin, in Users) */
  readOnly?: boolean;
}[] = [
  { id: "name", label: i18n.name, type: "text", readOnly: true },
  { id: "profile", label: i18n.about, type: "area" },
  { id: "homepage", label: i18n.homepage, type: "url" },
  { id: "linkedin", label: i18n.linkedin, type: "url" },
  { id: "github", label: i18n.github, type: "url" },
];

// - profile form, filled w/ the values of the server
const ProfileForm = ({ profile }: { profile: MyProfile }) => {
  const updateMe = useUpdateMe();
  const [values, setValues] = useState<MyProfile>(profile);
  const changed = profileFields.some(
    (f) => !f.readOnly && (values[f.id] || "") !== (profile[f.id] || ""),
  );
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const changes: MyProfile = {};
    profileFields.forEach((f) => {
      if (!f.readOnly && (values[f.id] || "") !== (profile[f.id] || "")) {
        changes[f.id] = values[f.id] || null;
      }
    });
    updateMe.mutate(changes, {
      onSuccess: () => toast.success(i18n.saved),
      onError: (err) => toast.error(err.message),
    });
  };
  return (
    <form className="evo-prefs-profile" onSubmit={onSubmit}>
      {profileFields.map((f) => (
        <label key={f.id} className={"evo-prefs-field-" + f.type}>
          {f.label}
          {f.type === "area" ? (
            <textarea
              className="form-control"
              rows={5}
              maxLength={10000}
              value={values[f.id] || ""}
              onChange={(e) => setValues({ ...values, [f.id]: e.target.value })}
            />
          ) : (
            <input
              className="form-control"
              type={f.type}
              readOnly={f.readOnly}
              maxLength={f.id === "name" ? 100 : 300}
              placeholder={f.type === "url" ? "https://..." : undefined}
              value={values[f.id] || ""}
              onChange={(e) => setValues({ ...values, [f.id]: e.target.value })}
            />
          )}
        </label>
      ))}
      <div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!changed || updateMe.isPending}
        >
          {i18n.save}
        </button>
      </div>
    </form>
  );
};

const Profile = () => {
  const { user } = useSession();
  const { data: profile, isLoading, error } = useMyProfile(!!user);

  useEffect(() => {
    document.title = "Metamorphe - " + i18n.profile;
  }, []);

  return (
    <div className="evo-prefs" data-testid="profile">
      <div className="evo-page-header">
        <h1 className="page-title">{i18n.profile}</h1>
      </div>
      {!user ? (
        <p>
          <Link to="/login">{i18n.login}</Link>
        </p>
      ) : isLoading ? (
        <Spinner />
      ) : error ? (
        <Alert message={(error as Error).message} type="danger" />
      ) : profile ? (
        <ProfileForm profile={profile} />
      ) : null}
    </div>
  );
};

export default Profile;
