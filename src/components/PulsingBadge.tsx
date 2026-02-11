import React from "react";

interface PulsingBadgeProps {
  count: number;
  className?: string;
}

const PulsingBadge: React.FC<PulsingBadgeProps> = ({
  count,
  className = "",
}) => {
  if (count === 0) return null;

  console.log(" PulsingBadge rendering with count:", count);

  return (
    <span
      className={`
        absolute -top-1 -right-1 
        bg-red-500 text-white text-xs 
        rounded-full h-5 w-5 
        flex items-center justify-center 
        font-bold
        shadow-lg
        animate-pulse
        ${className}
      `}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
};

export default PulsingBadge;
