"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AudioToggle from "@/components/AudioToggle";
import BackToTop from "@/components/BackToTop";
import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import Section from "@/components/Section";
import VersePage from "@/components/pages/VersePage";
import GalleryPage from "@/components/pages/GalleryPage";
import DatePage from "@/components/pages/DatePage";
import LocationPage from "@/components/pages/LocationPage";
import WishesPage from "@/components/pages/WishesPage";
import ClosingPage from "@/components/pages/ClosingPage";
import { useBackgroundAudio } from "@/hooks/useBackgroundAudio";

const SONG = "/audio/song.mp3";

export default function Invitation() {
  const audio = useBackgroundAudio(SONG);
  const [heroReady, setHeroReady] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const startAudio = useRef(audio.start);
  startAudio.current = audio.start;

  useEffect(() => {
    if (document.fonts) document.fonts.ready.then(() => setFontsReady(true));
    else setFontsReady(true);
    const t = setTimeout(() => setTimedOut(true), 8000); // ماننساش الضيف على شاشة التحميل
    return () => clearTimeout(t);
  }, []);

  // المتصفحات بتمنع تشغيل الصوت من غير تفاعل: الأغنية تبدأ مع أول لمسة أو ضغطة في أي حتة
  useEffect(() => {
    const go = () => startAudio.current();
    const opts = { once: true, passive: true } as const;
    window.addEventListener("click", go, opts);
    window.addEventListener("touchend", go, opts);
    window.addEventListener("keydown", go, opts);
    return () => {
      window.removeEventListener("click", go);
      window.removeEventListener("touchend", go);
      window.removeEventListener("keydown", go);
    };
  }, []);

  const onHeroReady = useCallback(() => setHeroReady(true), []);
  const steps = [fontsReady, heroReady, audio.available !== null];
  const progress = steps.filter(Boolean).length / steps.length;
  const ready = progress === 1 || timedOut;

  return (
    <main className="min-h-[100svh]">
      <Preloader show={!ready} progress={progress} />

      {audio.available && (
        <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-3 z-150">
          <AudioToggle muted={!audio.playing} onToggle={audio.toggleMute} />
        </div>
      )}

      <BackToTop />

      {/* كل المحتوى اللي بيتسكرل (من غير الحاجات الثابتة زي زرار الصوت والسهم) */}
      <div id="invite-content" className="[will-change:transform]">
      <Hero start={ready} onReady={onHeroReady} />

      <div className="shadow-[0_0_40px_rgba(60,40,10,0.15)] sm:mx-auto sm:max-w-[560px]">
        <Section label="الدعوة">{() => <VersePage />}</Section>
        <Section label="الموعد">{({ active }) => <DatePage active={active} />}</Section>
        <Section label="صور العرسان">{({ active }) => <GalleryPage active={active} />}</Section>
        <Section label="مكان الفرح">{({ near, active }) => <LocationPage near={near} active={active} />}</Section>
        <Section label="حائط التهاني">{({ near }) => <WishesPage near={near} />}</Section>
        <Section label="الختام">
          {({ active }) => <ClosingPage active={active} />}
        </Section>
      </div>
      </div>
    </main>
  );
}
