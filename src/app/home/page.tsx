"use client";
import Image from "next/image";
import { ChangeEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Header } from "@/components/Header";
import { GoArrowRight } from "react-icons/go";

export default function Ui() {
  const [username, setUsername] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const router = useRouter();

  const handleUsernameChange = (event:ChangeEvent<HTMLInputElement>) => {
    setUsername(event.target.value);
  };

  const handleUsernameSubmit = () => {
    if (username.trim() !== "") {
      router.push(`/user-profile?username=${encodeURIComponent(username)}`);
      setShowDialog(false);
    } else {
      alert("Please enter a valid username.");
    }
  };

  return (
    <div>
      <Header />
      <div className="relative w-full h-screen bg-gradient-to-t from-[#fffbd5] to-[#D3CCE3] overflow-hidden">
        {/* Version announcement box */}
        <div className="flex items-center justify-center absolute top-10 w-full z-20">
          <a
            href="#"
            className="border py-1 px-4 rounded-lg bg-white/40 shadow-md backdrop-blur-md flex items-center space-x-2"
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
            background: "radial-gradient(circle, #d9a7c7 30%, transparent 90%)",
            width: "500px",
            height: "500px",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            opacity: 0.7,
            filter: "blur(80px)",
          }}
        ></div>

        {/* King Image with side images */}
        <div className="flex items-center justify-center h-[70%] mb-20 relative">
          {/* Left image */}

          <div className="absolute left-20 z-20 transform transition-all duration-300 hover:rotate-y-180 hover:scale-110">
          <div
          className="absolute"
          style={{
            background: "radial-gradient(circle, #2F2F2F 30%, transparent 90%)",
            width: "500px",
            height: "500px",
            top: "60%",
            left: "60%",
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            opacity: 0.7,
            filter: "blur(80px)",
          }}
        ></div>
            <Image
              src="/images/k1.png"
              alt="king left"
              height={292}
              width={292}
              className="transform transition-all duration-300"
            />
          </div>

          {/* King Image */}
          <Image
            src="/images/king1.png"
            alt="king center"
            height={492}
            width={492}
            className="relative z-10"
          />
          <div className="absolute text-6xl font-bold text-white z-20 text-shadow-md">
            KING
          </div>

          {/* Right image */}
          <div className="absolute right-20 z-20 transform transition-all duration-300 hover:rotate-y-180 hover:scale-110">
          <div
          className="absolute"
          style={{
            background: "radial-gradient(circle, #F5C71A 30%, transparent 90%)",
            width: "500px",
            height: "500px",
            top: "60%",
            left: "60%",
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            opacity: 0.7,
            filter: "blur(80px)",
          }}
        ></div>
            <Image
              src="/images/king2.png"
              alt="king right"
              height={292}
              width={292}
              className="transform transition-all duration-300"
            />
          </div>
        </div>

        {/* Icons with glowing blue circle */}
        <div className="absolute bottom-[258px] w-full flex justify-center gap-8 opacity-80">
          {["queen1", "horse", "hatti", "bishop", "pawn"].map((icon, index) => (
            <div
              key={index}
              className="relative w-[60px] h-[60px] rounded-full border-4 border-blue-500 glow-effect flex items-center justify-center"
            >
              <Image
                src={`/images/${icon}.png`}
                alt={icon}
                layout="fill"
                objectFit="contain"
                className="transition-transform transform hover:scale-125 hover:opacity-100 duration-300 ease-in-out"
              />
            </div>
          ))}
        </div>

        {/* Button to open dialog for username input */}
        <div className="absolute bottom-20 w-full flex justify-center z-20">
          <button
            onClick={() => setShowDialog(true)} // Show dialog on button click
            className="px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-700 transition shadow-lg"
          >
            Enter Username
          </button>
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
                className="p-2 rounded-md border-2 border-gray-400 text-gray-800"
              />
              <button
                onClick={handleUsernameSubmit}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-700 transition"
              >
                Submit
              </button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add custom styles for glowing effect */}
        <style jsx>{`
          .glow-effect {
            box-shadow: 0 0 15px rgba(0, 0, 255, 0.7), 0 0 25px rgba(0, 0, 255, 0.5);
            transition: box-shadow 0.3s ease-in-out;
          }

          .glow-effect:hover {
            box-shadow: 0 0 25px rgba(0, 0, 255, 0.8), 0 0 35px rgba(0, 0, 255, 0.6);
          }

          .text-shadow-md {
            text-shadow: 0 4px 6px rgba(0, 0, 0, 0.6);
          }

          /* 3D Hover effect */
          .transform:hover {
            transform: rotateY(30deg) scale(1.2);
          }

          .hover\:rotate-y-180:hover {
            transform: rotateY(180deg) scale(1.2);
          }

          .hover\:scale-110:hover {
            transform: scale(1.1);
          }
        `}</style>
      </div>
    </div>
  );
}
