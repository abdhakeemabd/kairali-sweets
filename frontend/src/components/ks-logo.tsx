export function KsLogo({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Kairali Sweets KS Logo"
    >
      {/* Left K vertical & serif bars in antique gold */}
      <path
        d="M22 10H31V14H28V38L44 18H49L34 37L49 62H41L29 41V66H32V70H20V66H23V14H20V10H22Z"
        fill="#C8963E"
      />
      {/* Intertwined calligraphic S in deep obsidian black */}
      <path
        d="M55 24C55 17 48 13 40 13C32 13 27 17.5 27 23.5C27 31 35 34.5 43 38C50.5 41.2 57 45 57 54C57 62.5 49 69 39 69C29.5 69 23 63.5 23 56C23 51.5 26 48.5 29.5 48.5C32 48.5 34 50.3 34 52.8C34 55 32 56.5 30 56.5C29 56.5 28.2 56.2 27.6 55.8C29 60.8 33.5 64 39 64C45.5 64 50.5 59.5 50.5 54C50.5 47.5 44.5 44.5 37.5 41.5C29.5 38 22 33.5 22 24C22 15.5 29.5 9 40 9C50 9 58 14.5 58 22.5C58 26 55.5 28 53 28C51 28 49.5 26.5 49.5 24.5C49.5 22.5 51 21 53 21C54 21 54.6 22 55 24Z"
        fill="#141414"
      />
    </svg>
  );
}
