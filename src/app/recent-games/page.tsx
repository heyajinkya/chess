"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { GoArrowRight } from "react-icons/go";
import { Header } from "@/components/Header";

interface Game {
  gameType: { name: string };
  gameTimeClass: string;
  user1Result: number; // 1 for win, 0 for loss/draw
  user2Result: number; // 1 for win, 0 for loss/draw
  user1: { username: string };
  user1Rating: number;
  user2: { username: string };
  user2Rating: number;
}

const UserGames = () => {
  const searchParams = useSearchParams();
  const userName = searchParams?.get("userName");
  const userId = searchParams?.get("userId");

  const [games, setGames] = useState<Game[]>([]); // Type-safe state
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchGames = async () => {
      if (!userId) {
        setError("User ID is required.");
        return;
      }

      try {
        const res = await fetch(`/api/recent-games?userId=${userId}`);
        const data = await res.json();
        if (data.error) {
          setError(data.error);
        } else {
          setGames(data.games || []);
        }
      } catch {
        setError("An error occurred while fetching the games.");
      }
    };

    fetchGames();
  }, [userId]);

  // Determine result based on user participation
  const determineResult = (game: Game) => {
    if (!userName) return null;

    const isWhite = game.user1.username.toLowerCase() === userName.toLowerCase();
    const isBlack = game.user2.username.toLowerCase() === userName.toLowerCase();

    // If the user is not in the game
    if (!isWhite && !isBlack) return "You did not participate in this game.";

    // Determine result based on whether the user is White or Black
    const userResult = isWhite ? game.user1Result : game.user2Result;
    if (userResult === 1) return "You won!";
    if (userResult === 0) return "You lost!";
    return "It's a draw!";
  };

  return (
    <div>
      <Header />
      <div className="relative w-full min-h-screen bg-gradient-to-t from-[#D3CCE3] to-[#fffbd5]">
        {/* Version 2.0 Banner */}
        <div className="flex items-center justify-center absolute top-10 w-full z-20">
          <a
            href="#"
            className="border py-2 px-6 rounded-full bg-white/50 shadow-xl backdrop-blur-lg flex items-center space-x-4 hover:bg-white/60 transition-all duration-300 ease-in-out"
          >
            <span className="bg-gradient-to-r from-red-500 to-blue-500 text-transparent bg-clip-text text-lg font-medium">
            Har gaye, review toh banta hai!
            </span>
            <span className="inline-flex items-center gap-2 text-blue-600">
              <GoArrowRight />
            </span>
          </a>
        </div>

        <div
          className="absolute"
          style={{
            background: "radial-gradient(circle, transparent 90%)",
            width: "400px", // Reduced size
            height: "400px", // Reduced size
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            opacity: 0.3,
            filter: "blur(60px)", // Reduced blur effect
          }}
        ></div>

        <div className="container mx-auto px-4 py-24"> {/* Reduced padding */}
          <h1 className="text-4xl font-bold text-center bg-gradient-to-r from-red-500 to-blue-500 text-transparent bg-clip-text mb-8">
            Recent Games
          </h1>
          {error && <p className="text-red-500 text-center">{error}</p>}
          {games.length === 0 && !error && (
            <p className="text-center text-gray-600">No games found.</p>
          )}

          {/* Cards Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {games.map((game, index) => (
              <div
                key={index}
                className="bg-white/70 shadow-xl rounded-lg overflow-hidden transform transition-all hover:scale-105 hover:shadow-2xl p-6"
              >
                <div className="font-semibold text-xl text-gray-800 mb-4">
                  Game {index + 1}
                </div>
                <div className="text-gray-600 mb-4">
                  <p>
                    <strong>Game Type:</strong> {game.gameType.name}
                  </p>
                  <p>
                    <strong>Time Control:</strong> {game.gameTimeClass}
                  </p>
                  <p>
                    <strong>Result:</strong> {determineResult(game)}
                  </p>
                  <p>
                    <strong>Rating:</strong> {game.user1.username} (
                    {game.user1Rating}) vs {game.user2.username} (
                    {game.user2Rating})
                  </p>
                </div>

                <div className="mt-4">
  {userName && ( // Ensure userName is available before rendering
    game.user1.username.toLowerCase() === userName.toLowerCase() ||
    game.user2.username.toLowerCase() === userName.toLowerCase() ? (
      <p
        className={`text-lg font-semibold ${
          game.user1.username.toLowerCase() === userName.toLowerCase()
            ? game.user1Result === 1
              ? "text-green-500"
              : "text-red-500"
            : game.user2Result === 1
            ? "text-green-500"
            : "text-red-500"
        }`}
      >
        {game.user1.username.toLowerCase() === userName.toLowerCase()
          ? game.user1Result === 1
            ? "You won!"
            : game.user1Result === 0
            ? "You lost!"
            : "Its a draw"
          : game.user2Result === 1
          ? "You won!"
          : game.user2Result === 0
          ? "You lost!"
          : "Its a draw"}
      </p>
    ) : (
      <p className="text-lg font-semibold text-gray-600">Its a draw.</p>
    )
  )}
</div>



                <Link
                  href={{
                    pathname: "/lichess",
                    query: {
                      userId,
                      gameId: index + 1,
                      userName: userName,
                    },
                  }}
                  className="mt-4 inline-block text-blue-500 font-semibold text-lg hover:underline"
                >
                  View Review
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Wrap your component in Suspense
const UserGamesWithSuspense = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UserGames />
    </Suspense>
  );
};

export default UserGamesWithSuspense;
