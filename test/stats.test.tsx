import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "../src/api/client";
import * as statsApi from "../src/api/stats";
import { HistoryPage } from "../src/pages/HistoryPage";
import { LeaderboardPage } from "../src/pages/LeaderboardPage";

vi.mock("../src/api/stats");

describe("LeaderboardPage", () => {
  beforeEach(() => vi.resetAllMocks());

  it("renders leaderboard entries and paginates", async () => {
    vi.mocked(statsApi.fetchLeaderboard)
      .mockResolvedValueOnce({
        items: [{ rank: 1, displayName: "Alice", totalScore: 1500, gamesPlayed: 3 }],
        page: 1,
        limit: 20,
        total: 25,
        totalPages: 2,
      })
      .mockResolvedValueOnce({
        items: [{ rank: 21, displayName: "Bob", totalScore: 400, gamesPlayed: 1 }],
        page: 2,
        limit: 20,
        total: 25,
        totalPages: 2,
      });

    render(<LeaderboardPage />);
    expect(await screen.findByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("1500")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByText("Bob")).toBeInTheDocument();
    expect(statsApi.fetchLeaderboard).toHaveBeenCalledWith(2, 20);
  });

  it("shows empty state when no games exist", async () => {
    vi.mocked(statsApi.fetchLeaderboard).mockResolvedValueOnce({
      items: [],
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    });

    render(<LeaderboardPage />);
    expect(await screen.findByText(/No games played yet/i)).toBeInTheDocument();
  });

  it("shows error banner and retries", async () => {
    vi.mocked(statsApi.fetchLeaderboard)
      .mockRejectedValueOnce(new ApiError(500, "error", "Failed to fetch leaderboard"))
      .mockResolvedValueOnce({
        items: [{ rank: 1, displayName: "Alice", totalScore: 900, gamesPlayed: 2 }],
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
      });

    render(<LeaderboardPage />);
    expect(await screen.findByText("Failed to fetch leaderboard")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Alice")).toBeInTheDocument();
  });
});

describe("HistoryPage", () => {
  beforeEach(() => vi.resetAllMocks());

  it("renders match history and paginates", async () => {
    vi.mocked(statsApi.fetchMyHistory)
      .mockResolvedValueOnce({
        matches: [
          { gameId: "g1", gameType: "trivia", score: 1200, rank: 1, finishedAt: "2026-12-20T12:00:00Z" },
        ],
        page: 1,
        limit: 20,
        total: 25,
        totalPages: 2,
      })
      .mockResolvedValueOnce({
        matches: [
          { gameId: "g2", gameType: "trivia", score: 800, rank: 2, finishedAt: "2026-12-19T12:00:00Z" },
        ],
        page: 2,
        limit: 20,
        total: 25,
        totalPages: 2,
      });

    render(<HistoryPage />);
    expect(await screen.findByText("1200")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByText("800")).toBeInTheDocument();
    expect(statsApi.fetchMyHistory).toHaveBeenCalledWith(2, 20);
  });

  it("shows error banner on failure", async () => {
    vi.mocked(statsApi.fetchMyHistory).mockRejectedValueOnce(
      new ApiError(500, "error", "Failed to fetch match history"),
    );

    render(<HistoryPage />);
    expect(await screen.findByText("Failed to fetch match history")).toBeInTheDocument();
  });
});