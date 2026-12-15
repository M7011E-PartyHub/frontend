import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../../auth/AuthProvider";
import { errorMessage } from "../../api/client";
import { Banner, Button, Field, Spinner } from "../../components/ui";
import { config } from "../../config";
import { deleteAccount, downloadMyData, getProfile, saveConsents, saveDisplayName, type Profile } from "./api";

export function ProfilePage() {
  const auth = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [terms, setTerms] = useState(false);
  const [stats, setStats] = useState(false);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getProfile().then(
      (p) => {
        setProfile(p);
        setName(p.displayName);
        setTerms(p.termsAccepted);
        setStats(p.statisticsAccepted);
      },
      (e) => setMessage({ kind: "error", text: errorMessage(e) }),
    );
  }, []);

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      setMessage({ kind: "success", text: success });
    } catch (e) {
      setMessage({ kind: "error", text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  }

  const onConsents = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await saveConsents(terms, stats);
      setProfile((p) => (p ? { ...p, termsAccepted: terms, statisticsAccepted: stats } : p));
    }, "Your choices were saved.");
  };

  const onName = (e: FormEvent) => {
    e.preventDefault();
    void run(() => saveDisplayName(name.trim()), "Profile saved.");
  };

  const onDelete = async () => {
    setBusy(true);
    try {
      await deleteAccount();
      await auth.logout();
    } catch (e) {
      setMessage({ kind: "error", text: errorMessage(e) });
      setBusy(false);
    }
  };

  if (!profile && !message) return <Spinner />;

  return (
    <div className="stack">
      <h1>Your profile</h1>
      {message && <Banner kind={message.kind}>{message.text}</Banner>}

      {profile && (
        <>
          <section className="card stack">
            <h2>Display name</h2>
            <form onSubmit={onName} className="stack">
              <Field label="Name shown to other players" hint="2 to 30 characters. Do not use your real name if you prefer not to.">
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} minLength={2} required />
              </Field>
              {!profile.termsAccepted && <Banner>Accept the terms below before you can edit your profile.</Banner>}
              <Button type="submit" disabled={busy || name.trim().length < 2}>
                Save name
              </Button>
            </form>
          </section>

          <section className="card stack">
            <h2>Privacy choices</h2>
            <form onSubmit={onConsents} className="stack">
              <label className="check">
                <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                <span>
                  I accept the terms and the privacy policy <span className="muted small">(version {config.policyVersion})</span>.
                  Needed to use my profile.
                </span>
              </label>
              <label className="check">
                <input type="checkbox" checked={stats} onChange={(e) => setStats(e.target.checked)} />
                <span>Save my match results and show them in leaderboards and my history.</span>
              </label>
              <p className="muted small">You can change these choices at any time. Every change is recorded with the policy version.</p>
              <Button type="submit" disabled={busy}>
                Save choices
              </Button>
            </form>
          </section>

          <section className="card stack">
            <h2>Your data</h2>
            <p>Download everything we store about you as a JSON file.</p>
            <div>
              <Button variant="secondary" disabled={busy} onClick={() => void run(downloadMyData, "Your file was downloaded.")}>
                Download my data
              </Button>
            </div>
          </section>

          <section className="card card-danger stack">
            <h2>Delete my account</h2>
            <p>
              This removes your profile, your packs and your consent records everywhere, and cannot be undone. Type{" "}
              <strong>DELETE</strong> to confirm.
            </p>
            <Field label="Confirmation">
              <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />
            </Field>
            <div>
              <Button variant="danger" disabled={busy || confirmText !== "DELETE"} onClick={() => void onDelete()}>
                Delete my account
              </Button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
