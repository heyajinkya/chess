"use client";

import { ChangeEvent, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Header } from "@/components/Header";
import { GoArrowRight } from "react-icons/go";

interface ChessUser {
  avatar: string;
  username: string;
  player_id: number;
  joined: number;
  last_online: number;
  status: string;
  country: string;
  followers: number;
  league: string;
  is_streamer: boolean;
  verified: boolean;
  url: string;
}

const ChessUserProfile = () => {
  const [username, setUsername] = useState<string>("");
  const [userInfo, setUserInfo] = useState<ChessUser | null>(null);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [showDialog, setShowDialog] = useState<boolean>(false);

  const fetchUserInfo = async () => {
    setLoading(true);
    setError("");
    setUserInfo(null);

    try {
      const response = await axios.get(`https://api.chess.com/pub/player/${username}`);
      setUserInfo(response.data);
    } catch {
      setError("Failed to fetch user information. Please check the username.");
    } finally {
      setLoading(false);
    }
  };

  const handleUsernameChange = (event:ChangeEvent<HTMLInputElement>) => {
    setUsername(event.target.value);
  };

  const handleUsernameSubmit = () => {
    if (username.trim() !== "") {
      fetchUserInfo();
      setShowDialog(false);
    } else {
      alert("Please enter a valid username.");
    }
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-t from-[#fffbd5] to-[#D3CCE3] overflow-hidden">
      <Header />
      <div className="absolute top-10 w-full z-20 flex justify-center">
        <a
          href="#"
          className="border py-1 px-4 rounded-lg bg-white/40 shadow-lg backdrop-blur-md flex items-center space-x-2 hover:scale-105 transition-all"
        >
          <span className="bg-gradient-to-r from-red-500 to-blue-500 text-transparent bg-clip-text text-lg font-medium">
          Har gaye, review toh banta hai!
          </span>
          <span className="inline-flex items-center gap-2 text-blue-600">
            <GoArrowRight />
          </span>
        </a>
      </div>

      <div className="container mx-auto top-[50px] p-4 relative z-10">
        <h1 className="text-3xl font-bold mb-4 text-center text-gray-800 transition-all duration-500 ease-in-out">
          Chess.com User Profile
        </h1>

        {/* Input section */}
        <div className="flex justify-center mb-6">
          <input
            type="text"
            placeholder="Enter Chess.com Username"
            value={username}
            onChange={handleUsernameChange}
            className="border border-gray-300 rounded px-4 py-2 w-1/3 focus:ring-2 focus:ring-blue-500 transition-all duration-300 ease-in-out transform hover:scale-105"
          />
          <button
            onClick={() => setShowDialog(true)}
            className="bg-blue-500 text-white px-6 py-2 rounded ml-2 mt-2 hover:bg-blue-600 transition-all duration-300 ease-in-out transform hover:scale-105"
          >
            Fetch Profile
          </button>
        </div>

        {/* Loading/Error states */}
        {loading && <p className="text-center text-lg text-gray-600">Loading...</p>}
        {error && <p className="text-red-500 text-center text-lg">{error}</p>}

        {/* Profile details */}
        {userInfo && (
          <div className="mt-8 border border-gray-300 p-6 rounded-lg shadow-xl bg-transparent max-w-md mx-auto transform hover:scale-105 transition-all duration-300 ease-in-out">
            <div className="flex justify-center mb-4 animate__animated animate__fadeIn">
              <img
                src={userInfo.avatar}
                alt="User Avatar"
                className="w-24 h-24 rounded-full border-4 border-blue-500"
              />
            </div>
            <h2 className="text-2xl font-bold text-center text-gray-900">{userInfo.username}</h2>
            <div className="text-center text-gray-600 mt-2">
              <p>Joined: {new Date(userInfo.joined * 1000).toLocaleDateString()}</p>
              <p>Last Online: {new Date(userInfo.last_online * 1000).toLocaleDateString()}</p>
              <p>Status: {userInfo.status}</p>
              <p>Location: {userInfo.country ? userInfo.country.split("/").pop()?.toUpperCase() : "Not Available"}</p>
              <p>Followers: {userInfo.followers}</p>
              <p>League: {userInfo.league}</p>
              <p>Verified: {userInfo.verified ? "Yes" : "No"}</p>
              <p>Streamer: {userInfo.is_streamer ? "Yes" : "No"}</p>
            </div>
            <div className="flex justify-center mt-4">
              <Link
                href={{
                  pathname: '/recent-games',
                  query: {
                    userId: userInfo.player_id,
                    userName: userInfo.username,
                  },
                }}
                className="text-blue-500 hover:underline transition-all duration-300 ease-in-out"
              >
                Get Recent Games
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Dialog for username input */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter Your Username</DialogTitle>
            <DialogDescription>
              Please enter your username below to continue.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center space-y-4">
            <input
              type="text"
              value={username}
              onChange={handleUsernameChange}
              placeholder="Enter your username"
              className="p-2 rounded-md border-2 border-gray-400 text-gray-800 transition-all duration-300 ease-in-out transform hover:scale-105"
            />
            <button
              onClick={handleUsernameSubmit}
              className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-700 transition-all duration-300 ease-in-out"
            >
              Submit
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ChessUserProfile;
