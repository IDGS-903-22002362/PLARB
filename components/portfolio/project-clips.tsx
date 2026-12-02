'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { Film, Play } from 'lucide-react';
import { showPlaceholders } from '@/lib/portfolio-data';
import { projectClips, type ProjectClip } from '@/lib/project-clips';
import { c, type Study } from '@/lib/projects';
import { usePreferences } from './preferences';

/** Muted, looping video that plays only while on screen and motion is on. */
function VideoClip({ clip }: { clip: ProjectClip }) {
  const { t, paused } = usePreferences();
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const stop = () => {
      if (!player.paused) player.pause();
    };
    if (paused || typeof IntersectionObserver === 'undefined') {
      stop();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !document.hidden)
          void player.play().catch(() => {});
        else stop();
      },
      { threshold: 0.35 },
    );
    const visibility = () => {
      if (document.hidden) stop();
    };
    observer.observe(player);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      stop();
    };
  }, [paused]);
  return (
    <video
      ref={video}
      src={clip.src}
      poster={clip.poster}
      width={clip.width}
      height={clip.height}
      muted
      loop
      playsInline
      preload="metadata"
      controls={paused}
      aria-label={t(clip.caption)}
    />
  );
}

/** A GIF; with motion paused it waits on its still frame until asked. */
function GifClip({ clip }: { clip: ProjectClip }) {
  const { t, paused } = usePreferences();
  const [requested, setRequested] = useState(false);
  const still = paused && !requested && Boolean(clip.poster);
  return (
    <>
      <Image
        unoptimized
        src={still && clip.poster ? clip.poster : clip.src}
        alt={t(clip.caption)}
        width={clip.width}
        height={clip.height}
        loading="lazy"
      />
      {still && (
        <button
          type="button"
          className="clip-play"
          onClick={() => setRequested(true)}
        >
          <Play aria-hidden="true" />
          {t(c('Reproducir', 'Play'))}
        </button>
      )}
    </>
  );
}

/** Marks where a clip goes and what to record for it. */
function ClipPlaceholder({ clip }: { clip: ProjectClip }) {
  const { t } = usePreferences();
  return (
    <div className="clip-placeholder">
      <Film aria-hidden="true" />
      <strong>{t(c('Espacio para video o GIF', 'Video or GIF slot'))}</strong>
      <code>public{clip.suggested}</code>
      <span>{t(clip.hint)}</span>
    </div>
  );
}

/** The system working, in short clips; hidden when there is nothing to show. */
export default function ProjectClips({ kind }: { kind: Study['kind'] }) {
  const { t } = usePreferences();
  const clips = projectClips[kind].filter(
    (clip) => clip.src !== '' || showPlaceholders,
  );
  if (!clips.length) return null;
  return (
    <div className="project-clips">
      <h3 className="story-subheading">
        {t(c('Míralo en acción', 'See it in action'))}
      </h3>
      <ul className="clip-grid">
        {clips.map((clip) => (
          <li
            key={clip.suggested}
            className={`clip ${clip.width < clip.height ? 'is-portrait' : 'is-landscape'} ${clip.src ? '' : 'is-placeholder'}`}
          >
            <figure>
              <div
                className="clip-frame"
                style={
                  { '--clip-ratio': clip.width / clip.height } as CSSProperties
                }
              >
                {!clip.src ? (
                  <ClipPlaceholder clip={clip} />
                ) : clip.type === 'gif' ? (
                  <GifClip clip={clip} />
                ) : (
                  <VideoClip clip={clip} />
                )}
              </div>
              <figcaption>{t(clip.caption)}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
