import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { RequireAuth } from "../src/auth/Guards";
import { PackEditorPage } from "../src/features/packs/PackEditorPage";
import { ProfilePage } from "../src/features/profile/ProfilePage";
import * as packsApi from "../src/features/packs/api";
import * as profileApi from "../src/features/profile/api";

const auth = vi.hoisted(() => ({
  value: { loading: false, authenticated: true, roles: ["player"], login: vi.fn(), logout: vi.fn(), name: "ana", userId: "u1", completeLogin: vi.fn() },
}));
vi.mock("../src/auth/AuthProvider", () => ({ useAuth: () => auth.value }));
vi.mock("../src/features/packs/api");
vi.mock("../src/features/profile/api", async (orig) => ({ ...(await orig<typeof profileApi>()), getProfile: vi.fn(), saveConsents: vi.fn(), saveDisplayName: vi.fn(), deleteAccount: vi.fn(), downloadMyData: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

describe("pack editor", () => {
  const renderEditor = () =>
    render(
      <MemoryRouter initialEntries={["/packs/new"]}>
        <Routes>
          <Route path="/packs/new" element={<PackEditorPage />} />
          <Route path="/packs/:id" element={<p>Pack saved page</p>} />
        </Routes>
      </MemoryRouter>,
    );

  it("shows what is missing and does not call the server", async () => {
    renderEditor();
    await userEvent.click(screen.getByRole("button", { name: "Save pack" }));
    expect(screen.getByText("Use at least 3 characters.")).toBeInTheDocument();
    expect(screen.getByText("Write the question.")).toBeInTheDocument();
    expect(packsApi.createPack).not.toHaveBeenCalled();
  });

  it("sends the pack with the chosen correct answer", async () => {
    vi.mocked(packsApi.createPack).mockResolvedValue({ id: "p1" } as never);
    renderEditor();
    await userEvent.type(screen.getByLabelText("Title"), "Space quiz");
    await userEvent.type(screen.getByLabelText("Question"), "Largest planet?");
    await userEvent.type(screen.getByLabelText("Option 1 of question 1"), "Mars");
    await userEvent.type(screen.getByLabelText("Option 2 of question 1"), "Jupiter");
    await userEvent.click(screen.getByLabelText("Option 2 is correct"));
    await userEvent.click(screen.getByRole("button", { name: "Save pack" }));
    await waitFor(() => expect(packsApi.createPack).toHaveBeenCalled());
    expect(packsApi.createPack).toHaveBeenCalledWith({
      title: "Space quiz",
      description: "",
      language: "en",
      visibility: "private",
      questions: [{ text: "Largest planet?", options: ["Mars", "Jupiter"], correctIndex: 1, timeLimitSeconds: 20 }],
    });
    expect(await screen.findByText("Pack saved page")).toBeInTheDocument();
  });

  it("adds options up to four and removes questions", async () => {
    renderEditor();
    const add = screen.getByRole("button", { name: "Add option" });
    await userEvent.click(add);
    await userEvent.click(add);
    expect(screen.queryByRole("button", { name: "Add option" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(screen.queryByLabelText("Question 1")).not.toBeInTheDocument();
  });

  it("shows the problems the server reports", async () => {
    const { ApiError } = await import("../src/api/client");
    vi.mocked(packsApi.createPack).mockRejectedValue(new ApiError(409, "limit_reached", "You can have at most 50 packs"));
    renderEditor();
    await userEvent.type(screen.getByLabelText("Title"), "Another one");
    await userEvent.type(screen.getByLabelText("Question"), "Q?");
    await userEvent.type(screen.getByLabelText("Option 1 of question 1"), "A");
    await userEvent.type(screen.getByLabelText("Option 2 of question 1"), "B");
    await userEvent.click(screen.getByRole("button", { name: "Save pack" }));
    expect(await screen.findByText("You can have at most 50 packs")).toBeInTheDocument();
  });
});

describe("profile page", () => {
  beforeEach(() => {
    vi.mocked(profileApi.getProfile).mockResolvedValue({ displayName: "Ana", termsAccepted: false, statisticsAccepted: false });
  });

  it("saves consents with the policy version", async () => {
    vi.mocked(profileApi.saveConsents).mockResolvedValue(undefined as never);
    render(<ProfilePage />);
    await userEvent.click(await screen.findByLabelText(/I accept the terms/));
    await userEvent.click(screen.getByRole("button", { name: "Save choices" }));
    await waitFor(() => expect(profileApi.saveConsents).toHaveBeenCalledWith(true, false));
    expect(await screen.findByText("Your choices were saved.")).toBeInTheDocument();
  });

  it("explains that terms are needed before editing", async () => {
    render(<ProfilePage />);
    expect(await screen.findByText(/Accept the terms below/)).toBeInTheDocument();
  });

  it("deletes the account only after typing DELETE, then signs out", async () => {
    vi.mocked(profileApi.deleteAccount).mockResolvedValue(undefined as never);
    render(<ProfilePage />);
    const button = await screen.findByRole("button", { name: "Delete my account" });
    expect(button).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Confirmation"), "DELETE");
    await userEvent.click(button);
    await waitFor(() => expect(profileApi.deleteAccount).toHaveBeenCalled());
    await waitFor(() => expect(auth.value.logout).toHaveBeenCalled());
  });

  it("shows an error when the server refuses", async () => {
    const { ApiError } = await import("../src/api/client");
    vi.mocked(profileApi.saveDisplayName).mockRejectedValue(new ApiError(403, "consent_required", "Accept the terms first"));
    vi.mocked(profileApi.getProfile).mockResolvedValue({ displayName: "Ana", termsAccepted: true, statisticsAccepted: false });
    render(<ProfilePage />);
    await userEvent.click(await screen.findByRole("button", { name: "Save name" }));
    expect(await screen.findByText("Accept the terms first")).toBeInTheDocument();
  });
});

describe("route guard", () => {
  it("keeps non-moderators out of staff pages", () => {
    auth.value = { ...auth.value, roles: ["player"] };
    render(<MemoryRouter><RequireAuth staff><p>secret queue</p></RequireAuth></MemoryRouter>);
    expect(screen.queryByText("secret queue")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("moderators");
  });
  it("lets moderators in", () => {
    auth.value = { ...auth.value, roles: ["player", "moderator"] };
    render(<MemoryRouter><RequireAuth staff><p>secret queue</p></RequireAuth></MemoryRouter>);
    expect(screen.getByText("secret queue")).toBeInTheDocument();
  });
  it("sends anonymous visitors to sign in", () => {
    auth.value = { ...auth.value, authenticated: false, roles: [] };
    render(<MemoryRouter initialEntries={["/packs?x=1"]}><RequireAuth><p>private</p></RequireAuth></MemoryRouter>);
    expect(auth.value.login).toHaveBeenCalledWith("/packs?x=1");
    expect(screen.queryByText("private")).not.toBeInTheDocument();
  });
});
