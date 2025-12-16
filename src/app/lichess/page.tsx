"use client";
import React, { useState, useEffect, Suspense } from "react";
import { Chessboard } from "react-chessboard";
import { Chess, Square } from "chess.js";
import { useSearchParams } from "next/navigation";
import { postChessApi } from "../api/lichess";
import { Header } from "@/components/Header";
import { GoArrowRight } from "react-icons/go";
import Image from "next/image";

// Utility function to extract only the moves from the PGN
const extractMoves = (pgn: string): string[] => {
  if (!pgn) return [];
  const cleanedPgn = pgn.replace(/{[%clk]*[^}]*}/g, "").trim();
  const movesPart = cleanedPgn.split("\n\n")[1]; // Get the moves part after headers
  if (!movesPart) return [];
  const moves = movesPart
    .split(/\d+\.\s/) // Split on move numbers
    .slice(1) // Remove the first empty part caused by the split
    .flatMap((move) => move.trim().split(" ")) // Split into individual moves
    .filter(
      (move) => move && !move.includes("{[%clk}") && !/^\d+\.\.\./.test(move)
    ); // Filter out unwanted tags
  return moves.map((move) => move.replace(/[+#?!]/g, ""));
};

// Function to split moves into white and black moves
const splitMoves = (moves: string[]) => {
  const whiteMoves: string[] = [];
  const blackMoves: string[] = [];
  moves.forEach((move, index) => {
    if (index % 2 === 0) whiteMoves.push(move);
    else blackMoves.push(move);
  });
  return { whiteMoves, blackMoves };
};

const ChessGame = () => {
  const [showBlunderImage, setShowBlunderImage] = useState(false);
  const searchParams = useSearchParams();
  const gameNumber = parseInt(searchParams.get("gameId") || "1", 10);
  const userId = searchParams.get("userId");
  const username = searchParams.get("userName");

  const [gameData, setGameData] = useState<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [moves, setMoves] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [boardPosition, setBoardPosition] = useState<string>("start");
  const [game] = useState(new Chess());
  const [moveIndex, setMoveIndex] = useState(-1);
  const [analysis, setAnalysis] = useState<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [arrows, setArrows] = useState<[Square, Square, string?][]>([]);
  const [accuracy, setAccuracy] = useState<number>(0); // Accuracy state
  const [gameOver, setGameOver] = useState<boolean>(false); // Track if game is over
  const [moveType, setMoveType] = useState<string>("");

  useEffect(() => {
    if (!username) {
      setError("Username not provided");
      return;
    }

    const fetchGameData = async () => {
      try {
        // 1️⃣ Get archives
        const archiveRes = await fetch(
          `https://api.chess.com/pub/player/${encodeURIComponent(
            username
          )}/games/archives`
        );

        if (!archiveRes.ok) {
          throw new Error("Invalid username");
        }

        const archiveData = await archiveRes.json();

        if (!archiveData.archives?.length) {
          setError("No games found for this user");
          return;
        }

        // 2️⃣ Fetch latest month
        const latestArchive =
          archiveData.archives[archiveData.archives.length - 1];

        const gamesRes = await fetch(latestArchive);

        if (!gamesRes.ok) {
          throw new Error("Failed to fetch games");
        }

        const gamesData = await gamesRes.json();

        if (!gamesData.games?.length) {
          setError("No games found");
          return;
        }

        // 3️⃣ Select game
        const selectedGame =
          gamesData.games[gamesData.games.length - Math.max(1, gameNumber)];

        if (!selectedGame?.pgn) {
          setError("Game PGN not available");
          return;
        }

        setGameData(selectedGame);
        setMoves(extractMoves(selectedGame.pgn));
      } catch (err) {
        setError("Failed to load games");
        console.error(err);
      }
    };

    fetchGameData();
  }, [username, gameNumber]);

  const playMove = (move: string): boolean => {
    // Check if the move indicates the game is over
    if (move === "0-1" || move === "1-0" || move === "1/2-1/2") {
      return false; // Return false since no move is actually made
    }

    // Check if the game is already over
    if (game.isGameOver()) {
      return false;
    }

    // Attempt to make the move
    const moveObj = game.move(move);
    if (moveObj) {
      // Move was successful
      setBoardPosition(game.fen()); // Update the board position
      getAnalysis(game.fen()); // Trigger analysis
      return true;
    } else {
      // Move was invalid
      return false;
    }
  };

  const getAnalysis = async (fen: string) => {
    try {
      const depth = 15;
      const data = await postChessApi({ fen, depth });
      console.log(data);

      if (
        data &&
        data.move &&
        data.eval !== undefined &&
        data.winChance !== undefined
      ) {
        setAnalysis({
          bestMove: data.move || "N/A",
          evaluation: data.eval || 0,
          winChance: data.winChance || 0,
        });

        // Parse the best move into "from" and "to" squares for arrow display
        const move = data.move;
        const from = move.slice(0, 2); // first two characters (e.g., "e2")
        const to = move.slice(2, 4); // next two characters (e.g., "e4")

        // Set the arrows state with an optional color
        setArrows([[from, to, "red"]]); // Example with red color for the arrow
        console.log(data.continuationArr);
        // If there are top 2 moves in continuation array, display them as arrows with different colors
        if (data.continuationArr && data.continuation.length > 1) {
          const topMoves = data.continuationArr.slice(0, 2); // Get the top 2 moves
          const newArrows = topMoves.map((move: string, index: number) => {
            const from = move.slice(0, 2); // first two characters (e.g., "e2")
            const to = move.slice(2, 4); // next two characters (e.g., "e4")
            return [from, to, index === 0 ? "green" : "blue"]; // Different colors for top 2 moves
          });
          setArrows((prevArrows) => [...prevArrows, ...newArrows]);
        }

        // Update accuracy calculation
        updateAccuracy(move, data.eval, data.winChance);
      } else {
        console.error(
          "Error in analysis response, missing expected fields:",
          data
        );
      }
    } catch (err) {
      console.error("Failed to fetch analysis:", err);
    }
  };

  const updateAccuracy = (
    bestMove: string,
    evalValue: number,
    winChance: number
  ) => {
    const currentMove = moves[moveIndex];

    // Determine if the move is a "blunder", "mistake", "inaccuracy", or "best move"
    if (evalValue <= -2) {
      setMoveType("Blunder"); // Major blunder (strong negative eval)
      setShowBlunderImage(true); // Show blunder image
      setTimeout(() => setShowBlunderImage(false), 1000);
    } else if (evalValue <= -0.5) {
      setMoveType("Mistake"); // Mistake (negative but not a major blunder)
    } else if (evalValue > 0.5) {
      setMoveType("Best Move"); // Great move (positive eval)
    } else if (Math.abs(evalValue) <= 0.2) {
      setMoveType("Book Move"); // Book move (within range of typical opening moves)
    } else {
      setMoveType("Inaccuracy"); // Slight inaccuracy (close to 0 but not optimal)
    }

    console.log(`Move: ${currentMove}, Suggested Best Move: ${bestMove}`);
    console.log(
      `Move Evaluation: ${evalValue}, Win Chance: ${Math.round(winChance)}%`
    );
    console.log(`Move Type: ${moveType}`);

    // Update accuracy based on comparison
    if (currentMove === bestMove) {
      setAccuracy((prevAccuracy) => prevAccuracy + 1); // Increment if the move matches
    }
    console.log("Current Accuracy:", accuracy);
  };

  const navigateMoves = (direction: "next" | "prev") => {
    const newIndex =
      direction === "next"
        ? Math.min(moveIndex + 1, moves.length - 1)
        : Math.max(moveIndex - 1, 0);
    setMoveIndex(newIndex);
    const move = moves[newIndex];
    playMove(move);
  };

  const determineResult = () => {
    if (!userId || !gameData || !username) return null; // Ensure both userId and gameData are present

    // Check if the user is the white or black player in the game
    const isWhite =
      gameData.white.username.toLowerCase() === username.toLowerCase();
    const isBlack =
      gameData.black.username.toLowerCase() === username.toLowerCase();

    // If the user is not in the game
    if (!isWhite && !isBlack) return "You did not participate in this game.";

    // Determine the result based on the player's color
    const userResult = isWhite ? gameData.white.result : gameData.black.result;
    console.log(userResult); // For debugging, shows the result (win, loss, draw, etc.)

    // Return the result message based on the player's result
    if (userResult === "win") return "You won!";
    if (["loss", "checkmated", "timeout"].includes(userResult))
      return "You lost!";
    return "It's a draw!";
  };

  const { whiteMoves, blackMoves } = splitMoves(moves);

  // Calculate final accuracy percentage when all moves are played
  const accuracyPercentage =
    moveIndex === moves.length - 1
      ? Math.round((accuracy / moves.length) * 100)
      : 0;

  useEffect(() => {
    if (game.isGameOver()) {
      setGameOver(true);
      return;
    }
  }, [game]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      if (e.key === "ArrowRight" || e.key === "n" || e.key === "N") {
        navigateMoves("next");
      } else if (e.key === "ArrowLeft" || e.key === "p" || e.key === "P") {
        navigateMoves("prev");
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [moveIndex, moves, gameOver]);

  return (
    <div>
      <Header />
      {/* Show blunder image when triggered */}
      {showBlunderImage && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/75 z-50"
          style={{ animation: "fadeOut 1s forwards" }}
        >
          <Image
            src="/images/blunder.jpg"
            alt="Blunder Detected"
            className="w-64 h-64 object-contain"
          />
        </div>
      )}

      <div className="flex items-center justify-center bg-[#fffbd5] mt-2 w-full z-20">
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
      <div className="min-h-screen bg-gradient-to-t from-[#D3CCE3] to-[#fffbd5] text-white flex items-start justify-center p-0">
        <div className="w-[1500px] bg-[#555653]  shadow-lg rounded-lg p-8 flex space-x-8">
          <div className="flex-1 text-white">
            <h1 className="text-2xl text-white font-bold  mb-6">
              Chess Game Viewer
            </h1>

            {error && (
              <div className="bg-red-100 text-red-800 p-4 rounded-lg">
                <p>{error}</p>
              </div>
            )}

            {!error && gameData ? (
              <>
                <div className="mb-6">
                  <h2 className="text-xl font-semibold  mb-4">Game Details</h2>
                  <div className="flex flex-col space-y-4">
                    <p className="text-white/70">
                      <strong>White:</strong> {gameData.white.username} (
                      {gameData.white.rating})
                    </p>
                    <p className="text-white/70">
                      <strong>Black:</strong> {gameData.black.username} (
                      {gameData.black.rating})
                    </p>
                    <p className="text-white">
                      <strong>Result:</strong> {determineResult()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex flex-col">
                    <h3 className="text-lg font-semibold text-white">
                      White Moves
                    </h3>
                    <ol className="list-decimal list-inside space-y-2">
                      {whiteMoves.map((move, index) => (
                        <li key={index} className="text-white/70">
                          {move}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex flex-col">
                    <h3 className="text-lg font-semibold text-white/">
                      Black Moves
                    </h3>
                    <ol className="list-decimal list-inside space-y-2">
                      {blackMoves.map((move, index) => (
                        <li key={index} className="text-white/70">
                          {move}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                {gameOver && (
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold text-white mb-4">
                      Accuracy
                    </h2>
                    <p className="text-gray-600">
                      <strong>Accuracy:</strong> {accuracyPercentage}%
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div>Loading...</div>
            )}
          </div>

          {/* Right side: Chessboard */}
          <div className="flex-1">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white mb-4">
                Chessboard
              </h2>
              <p className="font-medium text-white/70">
                {gameData ? gameData.black.username : null}
              </p>
              {/* <Chessboard
            position={boardPosition}
            onPieceDrop={(from, to) => playMove(`${from}${to}`)}
            customArrows={arrows}
          /> */}
              <div className="bg-gradient-to-b from-white via-white to-black h-[560px] w-[560px] flex justify-center items-center rounded-lg shadow-lg">
                {/* The actual chessboard */}
                <div className="flex justify-center items-center">
                  <Chessboard
                    position={boardPosition}
                    onPieceDrop={(from, to) => playMove(`${from}${to}`)}
                    customArrows={arrows}
                    boardWidth={540}
                    id="BasicBoard"
                    customBoardStyle={{
                      borderRadius: "10px",
                      boxShadow: "0 4px 15px rgba(0, 0, 0, 0.3)",
                    }}
                    customDarkSquareStyle={{
                      backgroundColor: "#ccd5dd",
                    }}
                    customLightSquareStyle={{
                      backgroundColor: "#fefffe",
                    }}
                    customPieces={{
                      wK: ({ squareWidth }) => (
                        <Image
                          src="/images/wk.png"
                          alt="White King"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                      bK: ({ squareWidth }) => (
                        <Image
                          src="/images/bk.png"
                          alt="Black King"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                      wQ: ({ squareWidth }) => (
                        <Image
                          src="/images/wq.png"
                          alt="White Queen"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                      bQ: ({ squareWidth }) => (
                        <Image
                          src="/images/bq.png"
                          alt="Black Queen"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                      wR: ({ squareWidth }) => (
                        <Image
                          src="/images/wr.png"
                          alt="White Rook"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                      bR: ({ squareWidth }) => (
                        <Image
                          src="/images/br.png"
                          alt="Black Rook"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                      wB: ({ squareWidth }) => (
                        <Image
                          src="/images/wb.png"
                          alt="White Bishop"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                      bB: ({ squareWidth }) => (
                        <Image
                          src="/images/bb.png"
                          alt="Black Bishop"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                      wN: ({ squareWidth }) => (
                        <Image
                          src="/images/wn.png"
                          alt="White Knight"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                      bN: ({ squareWidth }) => (
                        <Image
                          src="/images/bn.png"
                          alt="Black Knight"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                      wP: ({ squareWidth }) => (
                        <Image
                          src="/images/wp.png"
                          alt="White Pawn"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px white",
                          }}
                        />
                      ),
                      bP: ({ squareWidth }) => (
                        <Image
                          src="/images/bp.png"
                          alt="Black Pawn"
                          style={{
                            width: squareWidth,
                            height: squareWidth,
                            objectFit: "contain",
                            boxShadow: "2px 2px 5px black",
                          }}
                        />
                      ),
                    }}
                  />
                </div>
              </div>
              <p className="font-medium text-white/70 mt-4">
                {gameData ? gameData.white.username : null}
              </p>
              <div className="flex justify-between mt-6 max-w-xl">
                <button
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  onClick={() => navigateMoves("prev")}
                  disabled={moveIndex === 0}
                >
                  Previous Move
                </button>
                <button
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  onClick={() => {
                    navigateMoves("next");
                  }}
                  disabled={moveIndex === moves.length - 1 || gameOver}
                >
                  Next Move
                </button>
              </div>
              {analysis && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-white mb-4">
                    Move Analysis
                  </h2>
                  <p className="text-white/70">
                    <strong>Best Move:</strong> {analysis.bestMove}
                  </p>
                  <p className="text-white/70">
                    <strong>Evaluation:</strong> {analysis.evaluation}{" "}
                    centipawns
                  </p>
                  <p className="text-white/70">
                    <strong>Win Chance:</strong>{" "}
                    {Math.round(analysis.winChance)}%
                  </p>
                  <p className="text-white/70">
                    <strong>Move Type:</strong> {moveType}
                  </p>
                </div>
              )}
            </div>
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
      <ChessGame />
    </Suspense>
  );
};

export default UserGamesWithSuspense;
