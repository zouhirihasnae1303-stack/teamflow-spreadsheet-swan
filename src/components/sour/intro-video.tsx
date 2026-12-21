import { useEffect, useRef, useState } from "react";

import logoMarine from "@/assets/SOUR_Logo_Couleur_FondMarine.png.asset.json";
import { Button } from "@/components/ui/button";
import { INTRO_POSTER_URL, INTRO_VIDEO_URL } from "@/lib/sour/media";

// Indicateur « introduction déjà vue » : mémoire de session uniquement, aucun contenu de message.
const SEEN_KEY = "sour-intro-vue";

type Mode = "attente" | "lecture" | "fixe" | "termine";

/**
 * Animation d'accueil : lecture unique, muette, « Passer » et « Rejouer ».
 * Image fixe si prefers-reduced-motion, si la lecture automatique est refusée,
 * si l'introduction a déjà été vue dans la session, ou si la vidéo manque.
 */
const FADE_EDGES = "[mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_75%)]";

export function IntroVideo({ bare = false }: { bare?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<Mode>(INTRO_VIDEO_URL ? "attente" : "fixe");

  useEffect(() => {
    const video = videoRef.current;
    if (!INTRO_VIDEO_URL || !video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
    if (reduced || seen) {
      setMode("fixe");
      return;
    }
    window.sessionStorage.setItem(SEEN_KEY, "1");
    video.play().then(
      () => setMode("lecture"),
      () => setMode("fixe"),
    );
  }, []);

  const skip = () => {
    videoRef.current?.pause();
    setMode("fixe");
  };

  const replay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().then(
      () => setMode("lecture"),
      () => setMode("fixe"),
    );
  };

  const showStill = mode === "fixe";

  return (
    <div
      className={
        bare
          ? "relative mx-auto aspect-video w-full overflow-hidden"
          : "relative mx-auto aspect-video w-full overflow-hidden rounded-xl bg-navy ring-1 ring-navy-raised"
      }
    >
      {INTRO_VIDEO_URL && (
        <video
          ref={videoRef}
          src={INTRO_VIDEO_URL}
          {...(INTRO_POSTER_URL ? { poster: INTRO_POSTER_URL } : {})}
          muted
          playsInline
          preload="auto"
          onEnded={() => setMode("termine")}
          aria-label="Animation du logo SOUR"
          className={showStill ? "hidden" : `size-full object-contain ${bare ? FADE_EDGES : ""}`}
        />
      )}
      {showStill &&
        (INTRO_POSTER_URL ? (
          <img
            src={INTRO_POSTER_URL}
            alt="SOUR"
            className={`size-full object-contain ${bare ? FADE_EDGES : ""}`}
          />
        ) : (
          <div className="flex size-full items-center justify-center p-8">
            <img
              src={logoMarine.url}
              alt="SOUR"
              width={288}
              height={66}
              className="h-auto w-48 sm:w-72"
            />
          </div>
        ))}

      <div className="absolute right-3 bottom-3 flex gap-2">
        {mode === "lecture" ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={skip}
            className="min-h-11 border-navy-raised bg-navy/70 px-4 text-navy-foreground backdrop-blur hover:bg-navy-raised hover:text-navy-foreground"
          >
            Passer
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={replay}
            disabled={!INTRO_VIDEO_URL || mode === "attente"}
            className="min-h-11 border-navy-raised bg-navy/70 px-4 text-navy-foreground backdrop-blur hover:bg-navy-raised hover:text-navy-foreground"
          >
            Rejouer
          </Button>
        )}
      </div>
    </div>
  );
}
