import { useCallback, useEffect, useState, type FormEvent } from "react";
import { errorMessage } from "../../api/client";
import { Banner, Button, Field, Spinner } from "../../components/ui";
import { acceptFriend, listFriends, removeFriend, requestFriend, type Friend } from "./api";

export function FriendsPage() {
  const [friends, setFriends] = useState<Friend[] | null>(null);
  const [userId, setUserId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setFriends(await listFriends());
    } catch (e) {
      setError(errorMessage(e));
      setFriends([]);
    }
  }, []);
  useEffect(() => void load(), [load]);

  async function act(fn: () => Promise<unknown>, done?: string) {
    setError(null);
    setInfo(null);
    try {
      await fn();
      if (done) setInfo(done);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  const onAdd = (e: FormEvent) => {
    e.preventDefault();
    const id = userId.trim();
    if (!id) return;
    void act(() => requestFriend(id), "Friend request sent.").then(() => setUserId(""));
  };

  if (!friends) return <Spinner />;
  const group = (s: Friend["status"]) => friends.filter((f) => f.status === s);

  return (
    <div className="stack">
      <h1>Friends</h1>
      {error && <Banner kind="error">{error}</Banner>}
      {info && <Banner kind="success">{info}</Banner>}

      <section className="card stack">
        <h2>Add a friend</h2>
        <form onSubmit={onAdd} className="row">
          <Field label="Friend's player id" hint="Ask your friend to copy it from their profile.">
            <input value={userId} onChange={(e) => setUserId(e.target.value)} required />
          </Field>
          <Button type="submit">Send request</Button>
        </form>
      </section>

      <FriendList title="Requests for you" items={group("incoming")} empty="No requests right now.">
        {(f) => (
          <>
            <Button onClick={() => void act(() => acceptFriend(f.userId))}>Accept</Button>
            <Button variant="ghost" onClick={() => void act(() => removeFriend(f.userId))}>
              Decline
            </Button>
          </>
        )}
      </FriendList>

      <FriendList title="Your friends" items={group("accepted")} empty="You have no friends yet. Send a request above.">
        {(f) => (
          <Button variant="ghost" onClick={() => void act(() => removeFriend(f.userId))}>
            Remove
          </Button>
        )}
      </FriendList>

      <FriendList title="Waiting for an answer" items={group("outgoing")} empty="No pending requests.">
        {(f) => (
          <Button variant="ghost" onClick={() => void act(() => removeFriend(f.userId))}>
            Cancel
          </Button>
        )}
      </FriendList>
    </div>
  );
}

function FriendList({ title, items, empty, children }: { title: string; items: Friend[]; empty: string; children: (f: Friend) => React.ReactNode }) {
  return (
    <section className="card stack">
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="muted">{empty}</p>
      ) : (
        <ul className="list">
          {items.map((f) => (
            <li key={f.userId} className="list-item">
              <span>{f.displayName}</span>
              <span className="actions">{children(f)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
