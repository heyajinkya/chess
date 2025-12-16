"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export const LogoTicker = () => {
  // Array of logo image sources (use actual image paths or URLs)
  const logos = [
    "/images/queen1.png", // Replace with your actual image path
    "/images/hatti.png", // Replace with your actual image path
    "/images/pawn.png", // Replace with your actual image path
    "/images/horse.png", // Replace with your actual image path
    "/images/queen1.png", // Replace with your actual image path
    "/images/pawn.png", // Replace with your actual image path
  ];

  return (
    <div className="py-8 md:py-12 bg-transparent text-white/5 overflow-hidden ">
      <div className="relative w-[590px] flex overflow-hidden">
        <motion.div
          className="flex gap-12 flex-none"
          animate={{
            translateX: "-100%",
          }}
          transition={{
            duration: 20, // Adjust speed as needed
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {/* Map through the logos array and render each logo */}
          {logos.map((logoSrc, index) => (
            <div key={index} className="flex items-center justify-center">
              <Image
                src={logoSrc}
                alt={`Logo ${index}`}
                width={120} // Adjust width as needed
                height={120} // Adjust height as needed
                className="transition-transform transform hover:scale-110"
              />
            </div>
          ))}

          {/* Repeat the same logos to create a seamless loop */}
          {logos.map((logoSrc, index) => (
            <div key={index + logos.length} className="flex items-center justify-center">
              <Image
                src={logoSrc}
                alt={`Logo ${index}`}
                width={120} // Adjust width as needed
                height={120} // Adjust height as needed
                className="transition-transform transform hover:scale-110"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};
