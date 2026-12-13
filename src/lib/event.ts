// كل بيانات الفرح في مكان واحد. الأسماء والقاعة وهمية (مشروع بورتفوليو).
export const EVENT = {
  groom: "أحمد",
  bride: "سارة",
  groomInitial: "أ",
  brideInitial: "س",
  namesLatin: "Ahmed & Sara",
  // الجمعة 12 مارس 2027، 7:30 مساءً بتوقيت القاهرة (UTC+2 في مارس)
  startISO: "2027-03-12T19:30:00+02:00",
  endISO: "2027-03-13T00:00:00+02:00",
  dateArabic: "الجمعة 12 مارس 2027",
  dateDots: "12 . 3 . 2027",
  skyPhrase: "بحضوركم تكتمل فرحتنا",
  venue: {
    name: "قاعة الياسمين للاحتفالات",
    address: "شارع النخيل، التجمع الخامس، القاهرة الجديدة",
    // استعلام عام للمنطقة، مش لمكان حقيقي
    mapQuery: "التجمع الخامس، القاهرة الجديدة",
  },
  program: [
    { time: "7:30", label: "الاستقبال" },
    { time: "8:30", label: "الزفّة" },
    { time: "9:30", label: "العشاء" },
    { time: "10:30", label: "التورتة" },
  ],
} as const;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
