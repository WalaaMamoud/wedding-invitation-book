"use client";

import Image from "next/image";

/** كارت الدعوة: الكلام مكتوب على الصورة نفسها، فالـ alt فيه نفس الكلام لقارئ الشاشة */
export default function VersePage() {
  return (
    <div className="absolute inset-0 bg-cream">
      <Image
        src="/images/invite-couple.webp"
        alt="عريس وعروسة ماشيين إيد في إيد في غابة وقت الغروب، جوه إطار دانتيل أبيض بالورد واللولي، وتحتهم قماشة تول مكتوب عليها: نتشرف بدعوتكم لحضور حفل زفافنا، ويسعدنا أن نشارك فرحتنا معكم"
        fill
        sizes="(max-width: 640px) 100vw, 560px"
        className="object-cover"
      />
    </div>
  );
}
