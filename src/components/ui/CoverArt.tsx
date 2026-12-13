import Image from "next/image";

/**
 * صورة الغلاف (نسبتها 0.65) جوه صفحة 9:16:
 * خلفية من نفس الصورة مكبّرة ومموّهة علشان الألوان تبقى متطابقة،
 * وفوقها الصورة الواضحة بعرض الصفحة وأطرافها بتدوب.
 */
export default function CoverArt({ alt, priority, onLoad }: { alt: string; priority?: boolean; onLoad?: () => void }) {
  const fade = "linear-gradient(to bottom, transparent 0, #000 6%, #000 94%, transparent 100%)";
  return (
    <>
      <Image
        src="/images/cover.webp"
        alt=""
        fill
        sizes="200px"
        className="scale-110 object-cover object-right blur-xl"
        aria-hidden
      />
      <div className="absolute inset-x-0 top-1/2 aspect-[1080/1663] -translate-y-1/2" style={{ maskImage: fade, WebkitMaskImage: fade }}>
        <Image src="/images/cover.webp" alt={alt} fill priority={priority} onLoad={onLoad} sizes="(max-width: 640px) 100vw, 560px" className="object-cover" />
      </div>
    </>
  );
}
