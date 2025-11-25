import React from "react";

export function AnimatedDots() {
  return (
    <span className="inline-block w-6 text-center" aria-label="Loading">
      <span className="animate-bounce inline-block" style={{ animationDelay: "0ms" }}>
        .
      </span>
      <span className="animate-bounce inline-block" style={{ animationDelay: "150ms" }}>
        .
      </span>
      <span className="animate-bounce inline-block" style={{ animationDelay: "300ms" }}>
        .
      </span>
    </span>
  );
}
