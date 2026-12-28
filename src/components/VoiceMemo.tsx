"use client";

/** Audio player that doesn't drag or open the card it sits on. */
export default function VoiceMemo({ src }: { src: string }) {
  return (
    <audio
      className="voice-memo"
      controls
      preload="none"
      src={src}
      aria-label="Voice memo"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    />
  );
}
