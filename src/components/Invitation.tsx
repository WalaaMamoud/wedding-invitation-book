"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Book, { type BookPage } from "@/components/Book";
import AudioToggle from "@/components/AudioToggle";
import Preloader from "@/components/Preloader";
import CoverPage from "@/components/pages/CoverPage";
import SwanPage from "@/components/pages/SwanPage";
import VersePage from "@/components/pages/VersePage";
import DatePage from "@/components/pages/DatePage";
import VenuePage from "@/components/pages/VenuePage";
import WishesPage from "@/components/pages/WishesPage";
import ClosingPage from "@/components/pages/ClosingPage";
import { useBackgroundAudio } from "@/hooks/useBackgroundAudio";

const SONG = "/audio/song.mp3";
const CRITICAL = ["cover", "swans"] as const;

export default function Invitation() {
  const audio = useBackgroundAudio(SONG);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const [fontsReady, setFontsReady] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [page, setPage] = useState(0);
  const startAudio = useRef(audio.start);
  startAudio.current = audio.start;

  useEffect(() => {
    if (document.fonts) document.fonts.ready.then(() => setFontsReady(true));
    else setFontsReady(true);
    const t = setTimeout(() => setTimedOut(true), 9000); // ماننساش الضيف على شاشة التحميل
    return () => clearTimeout(t);
  }, []);

  const markLoaded = useCallback((k: string) => setLoaded((s) => (s[k] ? s : { ...s, [k]: true })), []);

  const steps = [fontsReady, audio.available !== null, ...CRITICAL.map((k) => !!loaded[k])];
  const progress = steps.filter(Boolean).length / steps.length;
  const ready = progress === 1 || timedOut;

  const onBeforeFlip = useCallback((from: number) => {
    if (from === 0) startAudio.current(); // الأغنية تشتغل مع ضغطة فتح الغلاف
  }, []);

  const pages = useMemo<BookPage[]>(
    () => [
      { id: "cover", label: "الغلاف", render: ({ goNext }) => <CoverPage play={ready} onOpen={goNext} onLoad={() => markLoaded("cover")} /> },
      { id: "swans", label: "البجع", render: ({ active }) => <SwanPage active={active} onLoad={() => markLoaded("swans")} /> },
      { id: "verse", label: "الآية والدعوة", render: ({ active }) => <VersePage active={active} /> },
      { id: "date", label: "الموعد", render: ({ active }) => <DatePage active={active} /> },
      { id: "venue", label: "مكان الفرح", render: ({ near }) => <VenuePage near={near} /> },
      { id: "wishes", label: "حائط التهاني", render: ({ near }) => <WishesPage near={near} /> },
      { id: "closing", label: "الختام", render: ({ active, goTo }) => <ClosingPage active={active} onRestart={() => goTo(1)} /> },
    ],
    [ready, markLoaded],
  );

  return (
    <main className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden">
      <Preloader show={!ready} progress={progress} />

      {audio.available && page > 0 && (
        <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-3 z-150">
          <AudioToggle muted={!audio.playing} onToggle={audio.toggleMute} />
        </div>
      )}

      <div
        className="relative"
        style={{
          width: "min(calc(100vw - 16px), calc((100dvh - 136px) * 0.5625), 560px)",
          aspectRatio: "9 / 16",
        }}
      >
        <Book pages={pages} onBeforeFlip={onBeforeFlip} onPageChange={setPage} />
      </div>
    </main>
  );
}
