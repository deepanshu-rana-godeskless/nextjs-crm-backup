import React from "react";

export function HeroGreeting({ firstName }: { firstName: string }) {
  return (
    <div className="flex flex-col items-center justify-center mt-16 mb-8">
      <img
        src="/fieldlink/assets/isra-logo.png"
        alt="ISRA Logo"
        width={72}
        height={72}
        className="mb-6"
      />
      <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2">
        {firstName ? `${firstName}` : ""}, How can I help?
      </h2>
    </div>
  );
}
