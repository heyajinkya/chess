import { FaArrowRight } from "react-icons/fa6";

export const Header = () => {
  return (
    <header className="sticky top-0 z-20 bg-custom-gradient backdrop-blur-md">
      {/* Top Info Bar */}
      <div className="flex justify-center items-center py-3 text-white text-sm gap-3">
        <p className="text-black/60 font-medium underline hidden md:block">
        GF nahi, toh chess ke moves sahi karte hai! 
        </p>
        <div className="inline-flex gap-1 items-center">
          <p>Get started for free</p>
          <FaArrowRight className="h-4 w-4" />
        </div>
      </div>
    </header>
  );
};
