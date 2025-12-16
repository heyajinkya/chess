export default function BackgroundGradient() {
    return (
      <div className="absolute inset-0 bg-gradient-to-t from-[#6c8491] via-[#6e858f] to-[#86b0c6]">
        {/* Radial gradient applied to the mid-left section */}
        <div
          className="absolute"
          style={{
            background: "radial-gradient(circle, #81746d 40%, transparent 80%)",
            width: "300px", // Fixed size for better control
            height: "300px", // Ensures the gradient is circular
            top: "50%", // Center vertically
            left: "45%", // Adjust horizontal alignment
            transform: "translate(-50%, -50%)", // Perfect centering for the gradient
            borderRadius: "50%", // Ensures the gradient stays circular
            opacity: 0.8, // Adds subtle transparency for blending
            filter: "blur(50px)", // Softens the edges of the gradient
          }}
        ></div>
      </div>
    );
  }
