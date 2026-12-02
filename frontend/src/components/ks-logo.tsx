import Image from "next/image";

export function KsLogo({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <Image
      src="/images/kairali/brand/logo.png"
      alt="Kairali Sweets Logo"
      width={96}
      height={96}
      priority
      className={`object-contain ${className}`}
    />
  );
}
