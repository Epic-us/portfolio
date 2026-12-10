import Image from "next/image";
import portfolioLogo from "@/assets/portfolio-logo.png";

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <Image src={portfolioLogo} alt="" width={34} height={34} />
    </span>
  );
}
