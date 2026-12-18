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
export function IntroVideo() {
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
    <div>
      <div className="relative mx-auto aspect-video w-full max-w-3xl overflow-hidden rounded-xl bg-navy">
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
            className={showStill ? "hidden" : "size-full object-contain"}
          />
        )}
        {showStill &&
          (INTRO_POSTER_URL ? (
            <img src={INTRO_POSTER_URL} alt="SOUR" className="size-full object-contain" />
          ) : (
            <div className="flex size-full items-center justify-center p-8">
              <img
                src={logoMarine.url}
                alt="SOUR"
                width={288}
                height={66}
                fetchPriority="high"
                className="h-auto w-48 sm:w-72"
              />
            </div>
          ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={skip}
          disabled={mode !== "lecture"}
          className="min-h-11 border-navy-raised bg-transparent text-navy-foreground hover:bg-navy-raised hover:text-navy-foreground"
        >
          Passer
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={replay}
          disabled={!INTRO_VIDEO_URL || mode === "lecture" || mode === "attente"}
          className="min-h-11 border-navy-raised bg-transparent text-navy-foreground hover:bg-navy-raised hover:text-navy-foreground"
        >
          Rejouer
        </Button>
      </div>

      {(!INTRO_VIDEO_URL || !INTRO_POSTER_URL) && (
        <p className="mx-auto mt-4 max-w-3xl rounded-lg border border-dashed border-navy-muted p-3 text-sm text-navy-muted">
          Emplacements en attente — fichiers non fournis :{" "}
          {!INTRO_VIDEO_URL && <span className="font-mono text-navy-foreground">SOUR_Web.mp4</span>}
          {!INTRO_VIDEO_URL && !INTRO_POSTER_URL && " et "}
          {!INTRO_POSTER_URL && <span className="font-mono text-navy-foreground">SOUR_Poster.jpg</span>}.
          Le logo est affiché à la place ; « Passer » et « Rejouer » s'activeront avec la vidéo.
        </p>
      )}
    </div>
  );
}
