import React from 'react';
import {
  Easing,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig
} from 'remotion';
import { getGalleryPhotoPool } from '../config/media';
import { pulseWeighted, rmsAt } from '../data/audio';
import { FONT_STACKS, SAFE_AREA, TOKENS } from '../design/tokens';
import { EASE_EXPO_OUT, SPRING_SNAPPY, clampInterpolate } from '../design/motion';
import { useSceneInfo, useSceneStart } from '../context/SceneStartContext';
import { computeAutoFitFontSize, getActiveLyricState, parseLyricTokens } from './lyricsUtils';

export type LyricVariant =
  | 'lockscreen'
  | 'messagesInput'
  | 'messagesBubble'
  | 'stacked'
  | 'notes'
  | 'waterBase'
  | 'waterLens'
  | 'player'
  | 'rain'
  | 'marquee'
  | 'camera'
  | 'gallery'
  | 'voiceMemo'
  | 'climax'
  | 'searchInput'
  | 'searchEcho'
  | 'switcher'
  | 'quiet'
  | 'melt'
  | 'minimal';

export interface LyricLineProps {
  variant?: LyricVariant;
  align?: 'left' | 'center';
  filled?: boolean;
  rowIndex?: number;
  speedDir?: -1 | 1;
}

export const LyricLine: React.FC<LyricLineProps> = ({
  variant = 'minimal',
  align = 'center',
  filled = true,
  rowIndex = 0,
  speedDir = -1,
}) => {
  // Sesuai kontrak ARCHITECTURE.md: frame global dibaca lewat SceneStartContext + useCurrentFrame()
  const seqLocalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { seqStart, sceneStart, dur } = useSceneStart();
  const { lyrics, photos, photoDim } = useSceneInfo();

  const globalFrame = seqStart + seqLocalFrame;
  const sceneFrame = globalFrame - sceneStart;
  const globalTime = globalFrame / fps;

  const active = getActiveLyricState(lyrics, globalTime);
  if (!active.activeLine) {
    return null;
  }

  const rawText = String(active.activeLine.text ?? '').trim();
  const isBlankPlaceholder = rawText.length === 0;
  const tokens = parseLyricTokens(rawText);
  const plainForMeasure = tokens.map((t) => t.word).join(' ');
  const lineElapsedFrames = Math.max(0, (globalTime - active.activeLine.start) * fps);
  const lineDurFrames = Math.max(12, (active.activeLine.end - active.activeLine.start) * fps);
  const energy = rmsAt(globalTime);
  const beat = pulseWeighted(globalTime);
  const lyricGlowAlpha = Math.min(0.68, 0.12 + energy * 0.38 + beat * 0.16);
  const lyricGlowBlur = Math.round(14 + energy * 24 + beat * 12);
  const wordGlowShadow = (emph: boolean, strong = false): string =>
    `0 0 ${Math.round(lyricGlowBlur * (strong ? 1.2 : 0.9))}px rgba(${emph ? '255,180,92' : '169,199,224'},${Math.min(0.8, lyricGlowAlpha * (strong ? 1.15 : 0.85)).toFixed(2)})`;

  // Varian S01 — Lockscreen iOS (muncul per kata, blur 14 -> 0)
  if (variant === 'lockscreen') {
    const fontSize = computeAutoFitFontSize(plainForMeasure, 64, 74, 900);
    const stagger = Math.max(4, Math.min(9, 34 / Math.max(1, tokens.length)));

    return (
      <div
        style={{
          fontFamily: FONT_STACKS.ios,
          fontSize,
          fontWeight: 600,
          lineHeight: 1.2,
          letterSpacing: '-0.02em',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'flex-start',
          gap: '6px 16px',
          maxWidth: 900,
        }}
      >
        {tokens.map((tk, i) => {
          const wp = clampInterpolate(sceneFrame, [i * stagger, i * stagger + 14], [0, 1], EASE_EXPO_OUT);
          const blurAmt = clampInterpolate(wp, [0, 1], [14, 0]);
          const ty = clampInterpolate(wp, [0, 1], [18, 0]);
          return (
            <span
              key={`ls-${i}`}
              style={{
                color: isBlankPlaceholder
                  ? 'rgba(169,199,224,0.82)'
                  : tk.emphasize
                  ? TOKENS.amber
                  : TOKENS.paper,
                opacity: wp,
                filter: blurAmt > 0.2 ? `blur(${blurAmt.toFixed(1)}px)` : 'none',
                transform: `translate3d(0, ${ty.toFixed(1)}px, 0)`,
                textShadow: isBlankPlaceholder ? 'none' : wordGlowShadow(tk.emphasize),
                display: 'inline-block',
              }}
            >
              {tk.word}
            </span>
          );
        })}
      </div>
    );
  }

  // Varian S02 — Kolom Input Pesan iOS (typewriter sinkron dengan tombol keyboard)
  if (variant === 'messagesInput') {
    const typeEnd = Math.max(12, Math.round(dur * 0.56));
    const count = Math.floor(clampInterpolate(sceneFrame, [0, typeEnd], [0, plainForMeasure.length]));
    const visible = plainForMeasure.slice(0, count);
    const caretOn = Math.floor(sceneFrame / 8) % 2 === 0;

    return (
      <div
        style={{
          fontFamily: FONT_STACKS.ios,
          fontSize: 32,
          fontWeight: 500,
          color: isBlankPlaceholder ? 'rgba(169,199,224,0.72)' : TOKENS.paper,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <span>{visible}</span>
        <span
          style={{
            display: 'inline-block',
            width: 3.5,
            height: 36,
            borderRadius: 2,
            backgroundColor: TOKENS.iosBlue,
            marginLeft: 2,
            opacity: caretOn ? 1 : 0.15,
          }}
        />
      </div>
    );
  }

  // Varian S02 — Gelembung Pesan Terkirim
  if (variant === 'messagesBubble') {
    const fontSize = computeAutoFitFontSize(plainForMeasure, 64, 74, 1180);
    const sendFrame = Math.round(dur * 0.58);
    const popOp = clampInterpolate(sceneFrame, [sendFrame - 2, sendFrame + 6], [0, 1]);

    return (
      <div
        style={{
          fontFamily: FONT_STACKS.ios,
          fontSize,
          fontWeight: 600,
          lineHeight: 1.16,
          letterSpacing: '-0.02em',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'flex-start',
          gap: '4px 16px',
          maxWidth: 1180,
          opacity: popOp,
        }}
      >
        {tokens.map((tk, i) => (
          <span
            key={`mb-${i}`}
            style={{
              color: isBlankPlaceholder
                ? 'rgba(244,247,250,0.86)'
                : tk.emphasize
                ? TOKENS.amber
                : TOKENS.paper,
            }}
          >
            {tk.word}
          </span>
        ))}
      </div>
    );
  }

  // Varian S03 — Tumpuk (kata raksasa menumpuk, 1 kata per 8th note + trail 5 salinan)
  if (variant === 'stacked') {
    const maxByHeight = Math.floor(760 / Math.max(1, tokens.length));
    const autoFit = computeAutoFitFontSize(plainForMeasure, 68, tokens.length <= 3 ? 188 : 144, 1480);
    const fontSize = Math.max(64, Math.min(autoFit, maxByHeight));
    const eighthFrames = 0.278 * fps;
    const stepF = Math.min(eighthFrames, Math.max(5, (dur - 12) / Math.max(1, tokens.length)));
    const justify = align === 'center' ? 'center' : 'flex-start';

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: justify,
          justifyContent: 'center',
          gap: 6,
          width: '100%',
          maxWidth: SAFE_AREA.maxWidth,
        }}
      >
        {tokens.map((tk, i) => {
          const hitFrame = i * stepF;
          const lf = sceneFrame - hitFrame;
          const sp = spring({ frame: lf, fps, config: SPRING_SNAPPY, from: 0, to: 1 });
          const sc = clampInterpolate(sp, [0, 1], [1.45, 1]);
          const ty = clampInterpolate(sp, [0, 1], [48, 0]);
          const op = clampInterpolate(lf, [-2, 5], [0, 1]);
          const trails = [0.08, 0.14, 0.22, 0.3, 0.4];

          return (
            <div key={`st-${i}`} style={{ position: 'relative', display: 'inline-block' }}>
              {lf > 0 &&
                lf < 22 &&
                trails.map((alpha, ti) => {
                  const lagSp = spring({
                    frame: lf - (5 - ti) * 1.4,
                    fps,
                    config: SPRING_SNAPPY,
                    from: 0,
                    to: 1,
                  });
                  const lagY = clampInterpolate(lagSp, [0, 1], [48, 0]) - (5 - ti) * 8;
                  const lagSc = clampInterpolate(lagSp, [0, 1], [1.45, 1]);
                  return (
                    <span
                      key={`tr-${ti}`}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        fontFamily: FONT_STACKS.display,
                        fontWeight: 900,
                        fontSize,
                        lineHeight: 0.94,
                        letterSpacing: '-0.04em',
                        color: tk.emphasize ? TOKENS.amber : TOKENS.mist,
                        opacity: alpha * clampInterpolate(lf, [0, 22], [1, 0]),
                        transform: `translate3d(0, ${lagY.toFixed(1)}px, 0) scale(${lagSc.toFixed(3)})`,
                        pointerEvents: 'none',
                      }}
                    >
                      {tk.word}
                    </span>
                  );
                })}
              <span
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  fontFamily: FONT_STACKS.display,
                  fontWeight: 900,
                  fontSize,
                  lineHeight: 0.94,
                  letterSpacing: '-0.04em',
                  color: isBlankPlaceholder
                    ? TOKENS.mist
                    : tk.emphasize
                    ? TOKENS.amber
                    : TOKENS.paper,
                  opacity: op,
                  transform: `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`,
                  textShadow: `0 22px 54px rgba(5,8,15,0.55), ${wordGlowShadow(tk.emphasize, true)}`,
                }}
              >
                {tk.word}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // Varian S04 — Catatan iOS (typewriter dengan kursor kuning #FFD60A)
  if (variant === 'notes') {
    const notesMaxW = photos.notes ? 1020 : 1460;
    const fontSize = computeAutoFitFontSize(plainForMeasure, 64, 92, notesMaxW);
    const totalChars = plainForMeasure.length;
    const typeEnd = Math.max(12, Math.round(dur * 0.64));
    const count = Math.floor(clampInterpolate(sceneFrame, [0, typeEnd], [0, totalChars]));
    const caretBlink =
      sceneFrame < typeEnd ? 1 : Math.floor((sceneFrame - typeEnd) / 8) % 2 === 0 ? 1 : 0.35;
    let consumed = 0;

    return (
      <div
        style={{
          fontFamily: FONT_STACKS.ios,
          fontSize,
          fontWeight: 700,
          lineHeight: 1.24,
          letterSpacing: '-0.03em',
          color: TOKENS.ink,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '8px 18px',
          maxWidth: notesMaxW,
        }}
      >
        {tokens.map((tk, wi) => {
          const wordStart = consumed;
          const wordLen = tk.word.length;
          consumed += wordLen + 1;
          const visibleLen = Math.max(0, Math.min(wordLen, count - wordStart));
          if (visibleLen <= 0) return null;
          const shown = tk.word.slice(0, visibleLen);
          const isLastVisible = count <= wordStart + wordLen;

          return (
            <span
              key={`nt-${wi}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                color: isBlankPlaceholder
                  ? 'rgba(13,27,46,0.46)'
                  : tk.emphasize
                  ? '#C46800'
                  : TOKENS.ink,
              }}
            >
              {shown}
              {isLastVisible && (
                <span
                  style={{
                    display: 'inline-block',
                    width: 8,
                    height: Math.round(fontSize * 1.02),
                    borderRadius: 4,
                    backgroundColor: TOKENS.iosYellow,
                    boxShadow: `0 0 ${Math.round(14 + energy * 24)}px rgba(255,214,10,0.88)`,
                    marginLeft: 6,
                    opacity: caretBlink,
                  }}
                />
              )}
            </span>
          );
        })}
        {count === 0 && (
          <span
            style={{
              display: 'inline-block',
              width: 8,
              height: Math.round(fontSize * 1.02),
              borderRadius: 4,
              backgroundColor: TOKENS.iosYellow,
              opacity: 1,
            }}
          />
        )}
      </div>
    );
  }

  // Varian S05 — Lensa Air (lapisan dasar kabur & salinan terbias tajam scale 1.25)
  if (variant === 'waterBase' || variant === 'waterLens') {
    const isLens = variant === 'waterLens';
    const fontSize = computeAutoFitFontSize(plainForMeasure, 64, 116, 1420);
    const fadeIn = clampInterpolate(lineElapsedFrames, [0, 12], [0, 1], EASE_EXPO_OUT);

    return (
      <div
        style={{
          fontFamily: FONT_STACKS.display,
          fontSize,
          fontWeight: 900,
          lineHeight: 1.12,
          letterSpacing: '-0.035em',
          textAlign: 'center',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '8px 22px',
          maxWidth: 1420,
          opacity: isLens ? fadeIn : fadeIn * 0.66,
          filter: isLens ? 'none' : 'blur(2.6px)',
        }}
      >
        {tokens.map((tk, i) => (
          <span
            key={`wb-${i}`}
            style={{
              color: isBlankPlaceholder
                ? TOKENS.mist
                : tk.emphasize
                ? TOKENS.amber
                : TOKENS.paper,
              textShadow: isLens ? wordGlowShadow(tk.emphasize, true) : 'none',
            }}
          >
            {tk.word}
          </span>
        ))}
      </div>
    );
  }

  // Varian S06 — Pemutar Musik iOS
  if (variant === 'player') {
    const activeFont = computeAutoFitFontSize(plainForMeasure, 64, 84, 960);
    const prevTokens = active.prevLine ? parseLyricTokens(active.prevLine.text || '') : null;
    const nextTokens = active.nextLine ? parseLyricTokens(active.nextLine.text || '') : null;
    const lineProg = Math.min(1, Math.max(0, lineElapsedFrames / lineDurFrames));
    const slideIn = spring({
      frame: Math.min(sceneFrame, lineElapsedFrames),
      fps,
      config: SPRING_SNAPPY,
      from: 0,
      to: 1,
    });
    const shiftY = clampInterpolate(slideIn, [0, 1], [38, 0]);

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          gap: 38,
          width: '100%',
          maxWidth: 960,
          transform: `translate3d(0, ${shiftY.toFixed(1)}px, 0)`,
        }}
      >
        {prevTokens && (
          <div
            style={{
              fontFamily: FONT_STACKS.ios,
              fontSize: Math.max(46, Math.round(activeFont * 0.7)),
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-0.025em',
              color: 'rgba(169,199,224,0.3)',
              filter: 'blur(2.2px)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '4px 16px',
            }}
          >
            {prevTokens.map((tk, i) => (
              <span key={i}>{tk.word}</span>
            ))}
          </div>
        )}

        <div
          style={{
            fontFamily: FONT_STACKS.ios,
            fontSize: activeFont,
            fontWeight: 800,
            lineHeight: 1.14,
            letterSpacing: '-0.03em',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px 18px',
          }}
        >
          {tokens.map((tk, i) => {
            const wordThreshold = i / Math.max(1, tokens.length);
            const lit = clampInterpolate(lineProg, [wordThreshold - 0.08, wordThreshold + 0.14], [0.42, 1]);
            return (
              <span
                key={`pl-${i}`}
                style={{
                  color: isBlankPlaceholder
                    ? TOKENS.paper
                    : tk.emphasize
                    ? TOKENS.amber
                    : TOKENS.paper,
                  opacity: lit,
                  textShadow:
                    lit > 0.8
                      ? `0 0 ${lyricGlowBlur}px rgba(${tk.emphasize ? '255,180,92' : '244,247,250'},${lyricGlowAlpha.toFixed(2)})`
                      : 'none',
                }}
              >
                {tk.word}
              </span>
            );
          })}
        </div>

        {nextTokens && (
          <div
            style={{
              fontFamily: FONT_STACKS.ios,
              fontSize: Math.max(46, Math.round(activeFont * 0.7)),
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-0.025em',
              color: 'rgba(169,199,224,0.24)',
              filter: 'blur(2.8px)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '4px 16px',
            }}
          >
            {nextTokens.map((tk, i) => (
              <span key={i}>{tk.word}</span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Varian S07 — Hujan (huruf jatuh satu per satu lalu mendarat dengan percikan riak)
  if (variant === 'rain') {
    const fontSize = computeAutoFitFontSize(plainForMeasure, 64, 104, 1520);
    const totalChars = Math.max(1, tokens.reduce((sum, tk) => sum + tk.word.length, 0));
    const stepF = Math.min(3.2, Math.max(0.8, (dur - 26) / totalChars));
    let charIdx = 0;

    return (
      <div
        style={{
          fontFamily: FONT_STACKS.display,
          fontSize,
          fontWeight: 900,
          lineHeight: 1.18,
          letterSpacing: '-0.03em',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '12px 22px',
          maxWidth: 1520,
        }}
      >
        {tokens.map((tk, wi) => (
          <span key={`rw-${wi}`} style={{ display: 'inline-flex', whiteSpace: 'nowrap' }}>
            {Array.from(tk.word).map((ch, ci) => {
              const idx = charIdx++;
              const delay = idx * stepF;
              const lf = sceneFrame - delay;
              const dropSp = spring({
                frame: lf,
                fps,
                config: { damping: 12, stiffness: 210, mass: 0.72 },
                from: 0,
                to: 1,
              });
              const startY = -260 - random(`s07-y-${idx}`) * 160;
              const ty = clampInterpolate(dropSp, [0, 1], [startY, 0]);
              const op = clampInterpolate(lf, [-2, 4], [0, 1]);
              const squash =
                lf > 8 && lf < 20 ? 1 + Math.sin(((lf - 8) / 12) * Math.PI) * 0.16 : 1;
              const rippleR = clampInterpolate(lf, [10, 26], [4, 46]);
              const rippleOp = clampInterpolate(lf, [10, 14, 26], [0, 0.55, 0]);

              return (
                <span key={`rc-${ci}`} style={{ position: 'relative', display: 'inline-block' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      color: isBlankPlaceholder
                        ? TOKENS.mist
                        : tk.emphasize
                        ? TOKENS.amber
                        : TOKENS.paper,
                      opacity: op,
                      transform: `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${squash.toFixed(3)}, ${(1 / squash).toFixed(3)})`,
                      textShadow: `0 10px 28px rgba(5,8,15,0.68), ${wordGlowShadow(tk.emphasize)}`,
                    }}
                  >
                    {ch}
                  </span>
                  {rippleOp > 0.02 && (
                    <span
                      style={{
                        position: 'absolute',
                        left: '50%',
                        bottom: 4,
                        width: rippleR * 2,
                        height: rippleR * 0.45,
                        borderRadius: '50%',
                        transform: 'translateX(-50%)',
                        border: `2px solid rgba(169,199,224,${rippleOp.toFixed(2)})`,
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                </span>
              );
            })}
          </span>
        ))}
      </div>
    );
  }

  // Varian S08 — Marquee (9 baris berulang selang-seling isi & outline)
  if (variant === 'marquee') {
    const isHero = rowIndex === 4;
    const fontSize = isHero ? 116 : 82;
    const estUnitWidth = Math.max(280, plainForMeasure.length * fontSize * 0.62) + 96;
    const copiesPerHalf = Math.max(2, Math.ceil(3600 / estUnitWidth));
    const halfWidth = copiesPerHalf * estUnitWidth;
    const pxSpeed = 220 + (rowIndex % 3) * 38;
    const pctPerSec = (pxSpeed / Math.max(1600, halfWidth)) * 50;
    const offsetPct = ((globalTime * pctPerSec) % 50) * speedDir;
    const finalShiftPct = speedDir < 0 ? offsetPct : offsetPct - 50;

    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          whiteSpace: 'nowrap',
          transform: `translate3d(${finalShiftPct.toFixed(3)}%, 0, 0) scale(${isHero ? (1 + beat * 0.03).toFixed(3) : '1'})`,
        }}
      >
        {Array.from({ length: copiesPerHalf * 2 }).map((_, ci) => (
          <span
            key={ci}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 28,
              paddingRight: 96,
              fontFamily: FONT_STACKS.display,
              fontSize,
              fontWeight: 900,
              letterSpacing: '-0.035em',
              textTransform: 'uppercase',
            }}
          >
            {tokens.map((tk, wi) => (
              <span
                key={wi}
                style={
                  filled
                    ? {
                        color: isHero
                          ? tk.emphasize
                            ? TOKENS.amber
                            : TOKENS.paper
                          : tk.emphasize
                          ? 'rgba(255,180,92,0.85)'
                          : 'rgba(244,247,250,0.68)',
                        textShadow: isHero ? wordGlowShadow(tk.emphasize) : 'none',
                      }
                    : {
                        color: 'transparent',
                        WebkitTextStroke: `2.5px ${tk.emphasize ? 'rgba(255,180,92,0.75)' : 'rgba(169,199,224,0.6)'}`,
                      }
                }
              >
                {tk.word}
              </span>
            ))}
            <span
              style={{
                width: isHero ? 18 : 12,
                height: isHero ? 18 : 12,
                borderRadius: '50%',
                backgroundColor: filled ? TOKENS.amber : 'rgba(169,199,224,0.5)',
                display: 'inline-block',
              }}
            />
          </span>
        ))}
      </div>
    );
  }

  // Varian S09 — Kamera iOS (subjek tajam di dalam kotak fokus kuning)
  if (variant === 'camera') {
    const fontSize = computeAutoFitFontSize(plainForMeasure, 64, 104, 1180);
    const lockFrame = Math.round(dur * 0.52);
    const blurAmt = clampInterpolate(
      sceneFrame,
      [0, lockFrame * 0.45, lockFrame * 0.78, lockFrame],
      [6.5, 1.2, 3.2, 0]
    );
    const boxSpring = spring({
      frame: sceneFrame - 4,
      fps,
      config: { damping: 14, stiffness: 200, mass: 0.72 },
      from: 0,
      to: 1,
    });
    const reticleScale = clampInterpolate(boxSpring, [0, 1], [1.4, 1.0]);
    const lockFlash =
      sceneFrame >= lockFrame && sceneFrame <= lockFrame + 10
        ? Math.sin(((sceneFrame - lockFrame) / 10) * Math.PI * 2) * 0.5 + 0.5
        : 0;
    const sunShift = clampInterpolate(sceneFrame, [0, lockFrame, dur], [-28, 12, 4], EASE_EXPO_OUT);

    return (
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', maxWidth: 1260 }}>
        <div
          style={{
            fontFamily: FONT_STACKS.display,
            fontSize,
            fontWeight: 900,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            textAlign: 'center',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '6px 18px',
            maxWidth: 1180,
            padding: '34px 48px',
            filter: blurAmt > 0.15 ? `blur(${blurAmt.toFixed(2)}px)` : 'none',
          }}
        >
          {tokens.map((tk, i) => (
            <span
              key={`cam-${i}`}
              style={{
                color: isBlankPlaceholder
                  ? TOKENS.mist
                  : tk.emphasize
                  ? TOKENS.amber
                  : TOKENS.paper,
                textShadow: `0 14px 42px rgba(5,8,15,0.72), ${wordGlowShadow(tk.emphasize)}`,
              }}
            >
              {tk.word}
            </span>
          ))}
        </div>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            border: `3.5px solid rgba(255,214,10,${(0.75 + lockFlash * 0.25).toFixed(2)})`,
            boxShadow: `0 0 ${Math.round(14 + lockFlash * 24)}px rgba(255,214,10,0.4)`,
            transform: `scale(${reticleScale.toFixed(3)})`,
            pointerEvents: 'none',
          }}
        >
          <div style={{ position: 'absolute', top: 0, left: '50%', width: 3.5, height: 14, backgroundColor: TOKENS.iosYellow, transform: 'translateX(-50%)' }} />
          <div style={{ position: 'absolute', bottom: 0, left: '50%', width: 3.5, height: 14, backgroundColor: TOKENS.iosYellow, transform: 'translateX(-50%)' }} />
          <div style={{ position: 'absolute', left: 0, top: '50%', height: 3.5, width: 14, backgroundColor: TOKENS.iosYellow, transform: 'translateY(-50%)' }} />
          <div style={{ position: 'absolute', right: 0, top: '50%', height: 3.5, width: 14, backgroundColor: TOKENS.iosYellow, transform: 'translateY(-50%)' }} />

          <div
            style={{
              position: 'absolute',
              right: -46,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 3,
              height: 170,
              backgroundColor: 'rgba(255,214,10,0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: 'rgba(5,8,15,0.65)',
                transform: `translateY(${sunShift.toFixed(1)}px)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="4.5" fill={TOKENS.iosYellow} />
                <path
                  d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7.1 7.1M16.9 16.9L19.1 19.1M19.1 4.9L16.9 7.1M7.1 16.9L4.9 19.1"
                  stroke={TOKENS.iosYellow}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Varian S10 — Galeri Foto iOS
  if (variant === 'gallery') {
    const count = tokens.length;
    const cols = count <= 3 ? count : count <= 4 ? 4 : count <= 6 ? 3 : 4;
    const stepFrames = Math.max(4, (dur - 22) / Math.max(1, count));
    const gridW = 1560;
    const gap = 16;
    const tileW = Math.floor((gridW - gap * (cols - 1)) / Math.max(1, cols));
    const tileH = count <= 4 ? 300 : count <= 6 ? 228 : 192;
    const galleryPool = getGalleryPhotoPool(photos);

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, ${tileW}px)`,
          gap,
          width: gridW,
          justifyContent: 'center',
        }}
      >
        {tokens.map((tk, i) => {
          const litStart = 4 + i * stepFrames;
          const litP = clampInterpolate(sceneFrame, [litStart, litStart + 10], [0, 1], EASE_EXPO_OUT);
          const isCurrent = sceneFrame >= litStart && sceneFrame < litStart + stepFrames + 2;
          const isLast = i === count - 1;
          const divePulse = isLast ? clampInterpolate(sceneFrame, [dur - 16, dur - 2], [0, 1]) : 0;

          const wordLen = Math.max(1, tk.word.length);
          const fitSize = Math.round(
            Math.max(40, Math.min(tileH * 0.36, (tileW * 1.42) / Math.max(wordLen, 2.2)))
          );
          const bgHueA = random(`s10-ga-${i}`) > 0.5 ? TOKENS.tide : '#1C3658';
          const bgHueB = tk.emphasize ? '#4B3116' : TOKENS.navy;
          const tilePhoto = galleryPool.length > 0 ? galleryPool[(i + 2) % galleryPool.length] : null;
          const scrimAlpha = Math.min(0.84, Math.max(0.28, photoDim + (1 - litP) * 0.22));

          return (
            <div
              key={`gl-${i}`}
              style={{
                width: tileW,
                height: tileH,
                borderRadius: 20,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 18,
                boxSizing: 'border-box',
                background: `linear-gradient(145deg, ${bgHueA} 0%, ${bgHueB} 100%)`,
                border: isCurrent
                  ? `3px solid ${TOKENS.iosBlue}`
                  : isLast && divePulse > 0.2
                  ? `3px solid ${TOKENS.amber}`
                  : '1.5px solid rgba(244,247,250,0.14)',
                boxShadow:
                  isCurrent || divePulse > 0.2
                    ? `0 0 ${Math.round(30 + divePulse * 40)}px rgba(10,132,255,0.52)`
                    : '0 10px 26px rgba(5,8,15,0.5)',
                transform: `scale(${(0.95 + litP * 0.05 + divePulse * 0.08).toFixed(3)})`,
                opacity: 0.36 + litP * 0.64,
              }}
            >
              {tilePhoto && (
                <img
                  src={tilePhoto}
                  alt=""
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${(1.04 + litP * 0.06).toFixed(3)})`,
                    filter: isCurrent ? 'saturate(1.16) contrast(1.06)' : 'saturate(0.88)',
                  }}
                />
              )}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: tilePhoto
                    ? `linear-gradient(180deg, rgba(5,8,15,${(scrimAlpha * 0.85).toFixed(2)}) 0%, rgba(5,8,15,${scrimAlpha.toFixed(2)}) 100%)`
                    : `radial-gradient(circle at 30% 25%, rgba(255,255,255,${(0.06 + litP * 0.14).toFixed(2)}) 0%, rgba(255,255,255,0) 68%)`,
                }}
              />
              <span
                style={{
                  position: 'relative',
                  fontFamily: FONT_STACKS.display,
                  fontWeight: 900,
                  fontSize: fitSize,
                  letterSpacing: '-0.03em',
                  textAlign: 'center',
                  lineHeight: 1.0,
                  textShadow: tilePhoto ? '0 8px 24px rgba(5,8,15,0.88)' : 'none',
                  color: isBlankPlaceholder
                    ? TOKENS.mist
                    : tk.emphasize
                    ? TOKENS.amber
                    : TOKENS.paper,
                }}
              >
                {tk.word}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // Varian S11 — Memo Suara
  if (variant === 'voiceMemo') {
    const fontSize = computeAutoFitFontSize(plainForMeasure, 64, 88, 1340);
    const playProg = dur > 0 ? Math.min(1, Math.max(0, sceneFrame / Math.max(1, dur - 6))) : 0;

    return (
      <div
        style={{
          fontFamily: FONT_STACKS.display,
          fontSize,
          fontWeight: 800,
          lineHeight: 1.24,
          letterSpacing: '-0.03em',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '12px 24px',
          maxWidth: 1340,
        }}
      >
        {tokens.map((tk, i) => {
          const threshold = i / Math.max(1, tokens.length);
          const lit = clampInterpolate(playProg, [threshold - 0.06, threshold + 0.08], [0.28, 1]);
          const activeNow =
            playProg >= threshold - 0.04 && playProg < threshold + 1 / Math.max(1, tokens.length);
          return (
            <span
              key={`vm-${i}`}
              style={{
                color: isBlankPlaceholder
                  ? TOKENS.mist
                  : tk.emphasize
                  ? TOKENS.amber
                  : activeNow
                  ? '#FF6961'
                  : TOKENS.paper,
                opacity: lit,
                transform: activeNow ? 'scale(1.06)' : 'scale(1)',
                textShadow: activeNow ? wordGlowShadow(tk.emphasize, true) : 'none',
                display: 'inline-block',
              }}
            >
              {tk.word}
            </span>
          );
        })}
      </div>
    );
  }

  // Varian S12 — Klimaks (slam 1.8->1 per kata + RGB split)
  if (variant === 'climax') {
    const isShort = tokens.length <= 2;
    const fontSize = computeAutoFitFontSize(plainForMeasure, 80, isShort ? 186 : 138, 1440);
    const stepF = Math.max(5, Math.min(12, (dur - 16) / Math.max(1, tokens.length)));
    const splitPx = 5 + beat * 16;

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: isShort ? 'column' : 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isShort ? 10 : '8px 36px',
          maxWidth: 1440,
          width: '100%',
        }}
      >
        {tokens.map((tk, i) => {
          const lf = sceneFrame - i * stepF;
          const sp = spring({
            frame: lf,
            fps,
            config: { damping: 13, stiffness: 260, mass: 0.65 },
            from: 0,
            to: 1,
          });
          const sc = clampInterpolate(sp, [0, 1], [1.8, 1]);
          const op = clampInterpolate(lf, [-2, 3], [0, 1]);
          const textColor = isBlankPlaceholder ? TOKENS.paper : tk.emphasize ? TOKENS.amber : TOKENS.paper;

          return (
            <div key={`cx-${i}`} style={{ position: 'relative', display: 'inline-block', opacity: op }}>
              <span
                style={{
                  position: 'absolute',
                  inset: 0,
                  fontFamily: FONT_STACKS.display,
                  fontWeight: 900,
                  fontSize,
                  lineHeight: 0.96,
                  letterSpacing: '-0.045em',
                  color: '#FF3B30',
                  opacity: 0.66,
                  transform: `translate3d(${(-splitPx).toFixed(1)}px, 0, 0) scale(${sc.toFixed(3)})`,
                  mixBlendMode: 'screen',
                  pointerEvents: 'none',
                }}
              >
                {tk.word}
              </span>
              <span
                style={{
                  position: 'absolute',
                  inset: 0,
                  fontFamily: FONT_STACKS.display,
                  fontWeight: 900,
                  fontSize,
                  lineHeight: 0.96,
                  letterSpacing: '-0.045em',
                  color: TOKENS.iosBlue,
                  opacity: 0.72,
                  transform: `translate3d(${splitPx.toFixed(1)}px, 0, 0) scale(${sc.toFixed(3)})`,
                  mixBlendMode: 'screen',
                  pointerEvents: 'none',
                }}
              >
                {tk.word}
              </span>
              <span
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  fontFamily: FONT_STACKS.display,
                  fontWeight: 900,
                  fontSize,
                  lineHeight: 0.96,
                  letterSpacing: '-0.045em',
                  color: textColor,
                  transform: `scale(${sc.toFixed(3)})`,
                  textShadow: wordGlowShadow(tk.emphasize, true),
                }}
              >
                {tk.word}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // Varian S13 — Pencarian iOS
  if (variant === 'searchInput') {
    const totalChars = plainForMeasure.length;
    const count = Math.floor(clampInterpolate(sceneFrame, [0, Math.round(dur * 0.72)], [0, totalChars]));
    const visible = plainForMeasure.slice(0, count);
    const caretOn = Math.floor(sceneFrame / 9) % 2 === 0;
    return (
      <div
        style={{
          fontFamily: FONT_STACKS.ios,
          fontSize: 36,
          fontWeight: 500,
          color: isBlankPlaceholder ? 'rgba(169,199,224,0.72)' : TOKENS.paper,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <span>{visible}</span>
        <span
          style={{
            display: 'inline-block',
            width: 3.5,
            height: 40,
            borderRadius: 2,
            backgroundColor: TOKENS.iosBlue,
            marginLeft: 3,
            opacity: caretOn ? 1 : 0.12,
          }}
        />
      </div>
    );
  }

  if (variant === 'searchEcho') {
    const fontSize = computeAutoFitFontSize(plainForMeasure, 64, 128, 1520);
    const totalChars = plainForMeasure.length;
    const count = Math.floor(clampInterpolate(sceneFrame, [0, Math.round(dur * 0.72)], [0, totalChars]));
    let consumed = 0;

    return (
      <div
        style={{
          fontFamily: FONT_STACKS.display,
          fontSize,
          fontWeight: 900,
          lineHeight: 1.0,
          letterSpacing: '-0.04em',
          textTransform: 'uppercase',
          textAlign: 'center',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '4px 18px',
          maxWidth: 1520,
        }}
      >
        {tokens.map((tk, wi) => {
          const startC = consumed;
          consumed += tk.word.length + 1;
          const visLen = Math.max(0, Math.min(tk.word.length, count - startC));
          if (visLen <= 0) return null;
          return (
            <span
              key={`se-${wi}`}
              style={{
                color: isBlankPlaceholder
                  ? 'rgba(169,199,224,0.45)'
                  : tk.emphasize
                  ? TOKENS.amber
                  : 'rgba(244,247,250,0.88)',
                textShadow: `0 12px 38px rgba(10,132,255,0.28), ${wordGlowShadow(tk.emphasize)}`,
              }}
            >
              {tk.word.slice(0, visLen)}
            </span>
          );
        })}
      </div>
    );
  }

  // Varian S14 — App Switcher
  if (variant === 'switcher') {
    const fontSize = computeAutoFitFontSize(plainForMeasure, 68, 112, 1500);
    const reveal = spring({
      frame: sceneFrame - 4,
      fps,
      config: SPRING_SNAPPY,
      from: 0,
      to: 1,
    });
    return (
      <div
        style={{
          fontFamily: FONT_STACKS.display,
          fontSize,
          fontWeight: 900,
          lineHeight: 1.08,
          letterSpacing: '-0.035em',
          textAlign: 'center',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '8px 20px',
          maxWidth: 1500,
          transform: `translate3d(0, ${clampInterpolate(reveal, [0, 1], [68, 0]).toFixed(1)}px, 0) scale(${clampInterpolate(reveal, [0, 1], [0.92, 1]).toFixed(3)})`,
          opacity: clampInterpolate(sceneFrame, [0, 10], [0, 1]),
          textShadow: `0 20px 60px rgba(5,8,15,0.92), 0 4px 16px rgba(5,8,15,0.9), ${wordGlowShadow(false)}`,
        }}
      >
        {tokens.map((tk, i) => (
          <span
            key={`sw-${i}`}
            style={{
              color: isBlankPlaceholder
                ? TOKENS.mist
                : tk.emphasize
                ? TOKENS.amber
                : TOKENS.paper,
            }}
          >
            {tk.word}
          </span>
        ))}
      </div>
    );
  }

  // Varian S15 — Hening
  if (variant === 'quiet') {
    const trackEm = clampInterpolate(sceneFrame, [0, dur], [0.02, 0.24], Easing.inOut(Easing.ease));
    const fadeIn = clampInterpolate(sceneFrame, [0, 22], [0, 1], EASE_EXPO_OUT);
    const fontSize = computeAutoFitFontSize(plainForMeasure, 64, 74, 1460);

    return (
      <div
        style={{
          fontFamily: FONT_STACKS.serif,
          fontStyle: 'italic',
          fontWeight: 400,
          fontSize,
          lineHeight: 1.38,
          letterSpacing: `${trackEm.toFixed(3)}em`,
          textAlign: 'center',
          color: TOKENS.mist,
          opacity: fadeIn * 0.92,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '8px 28px',
          maxWidth: 1460,
          textShadow: `0 0 ${Math.round(24 + energy * 24)}px rgba(169,199,224,${(0.18 + energy * 0.22).toFixed(2)})`,
        }}
      >
        {tokens.map((tk, i) => (
          <span
            key={`qt-${i}`}
            style={{
              color: isBlankPlaceholder
                ? 'rgba(169,199,224,0.72)'
                : tk.emphasize
                ? TOKENS.amber
                : TOKENS.paper,
            }}
          >
            {tk.word}
          </span>
        ))}
      </div>
    );
  }

  // Varian S16 — Larut
  if (variant === 'melt') {
    const fontSize = computeAutoFitFontSize(plainForMeasure, 64, 74, 900);
    let idxCounter = 0;

    return (
      <div
        style={{
          fontFamily: FONT_STACKS.ios,
          fontSize,
          fontWeight: 600,
          lineHeight: 1.24,
          letterSpacing: '-0.02em',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'flex-start',
          gap: '8px 18px',
          maxWidth: 900,
        }}
      >
        {tokens.map((tk, wi) => (
          <span key={`mw-${wi}`} style={{ display: 'inline-flex', whiteSpace: 'nowrap' }}>
            {Array.from(tk.word).map((ch, ci) => {
              const ciAll = idxCounter++;
              const delay = 14 + random(`s16-md-${ciAll}`) * 46;
              const speed = 0.72 + random(`s16-ms-${ciAll}`) * 0.85;
              const mp = clampInterpolate(
                sceneFrame,
                [delay, delay + 96 / speed],
                [0, 1],
                Easing.bezier(0.35, 0, 0.85, 0.45)
              );
              const dropY = mp * (240 + random(`s16-dy-${ciAll}`) * 220);
              const stretchY = 1 + mp * 1.45;
              const blurAmt = mp * 8;
              const op = clampInterpolate(mp, [0, 0.55, 1], [1, 0.65, 0]);
              return (
                <span
                  key={`mc-${ci}`}
                  style={{
                    display: 'inline-block',
                    transformOrigin: '50% 0%',
                    transform: `translate3d(0, ${dropY.toFixed(1)}px, 0) scaleY(${stretchY.toFixed(3)})`,
                    filter: blurAmt > 0.2 ? `blur(${blurAmt.toFixed(1)}px)` : 'none',
                    opacity: op,
                    textShadow: isBlankPlaceholder ? 'none' : wordGlowShadow(tk.emphasize),
                    color: isBlankPlaceholder
                      ? TOKENS.mist
                      : tk.emphasize
                      ? TOKENS.amber
                      : TOKENS.paper,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
        ))}
      </div>
    );
  }

  // Fallback minimal
  const minimalSize = computeAutoFitFontSize(plainForMeasure, 64, 96, 1460);
  const minimalIn = clampInterpolate(lineElapsedFrames, [0, 12], [0, 1], EASE_EXPO_OUT);
  return (
    <div
      style={{
        fontFamily: FONT_STACKS.display,
        fontWeight: 800,
        fontSize: minimalSize,
        lineHeight: 1.15,
        textAlign: 'center',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '8px 20px',
        maxWidth: 1460,
        opacity: minimalIn,
      }}
    >
      {tokens.map((tk, i) => (
        <span key={`mn-${i}`} style={{ color: tk.emphasize ? TOKENS.amber : TOKENS.paper }}>
          {tk.word}
        </span>
      ))}
    </div>
  );
};
