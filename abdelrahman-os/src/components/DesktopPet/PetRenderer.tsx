import { useEffect, useRef } from 'react';
import { CAT_SHEET, catSheetMeta, type CatAnimName } from './catSheetMeta';

type Props = {
  anim: CatAnimName;
  frame: number;
  facing: 1 | -1;
  size: number;
  className?: string;
};

const BASE = 64;

export function PetRenderer({ anim, frame, facing, size, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetRef = useRef<HTMLImageElement | null>(null);
  const readyRef = useRef(false);

  useEffect(() => {
    const image = new Image();
    image.decoding = 'async';
    image.src = CAT_SHEET;
    const onLoad = () => {
      sheetRef.current = image;
      readyRef.current = true;
      paint();
    };
    image.addEventListener('load', onLoad);
    if (image.complete) onLoad();
    return () => image.removeEventListener('load', onLoad);

    function paint() {
      const canvas = canvasRef.current;
      const sheet = sheetRef.current;
      if (!canvas || !sheet || !readyRef.current) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const { frameWidth, frameHeight, animations } = catSheetMeta;
      const meta = animations[anim];
      const col = Math.min(frame, meta.frames - 1);
      const px = Math.round(BASE * size);
      if (canvas.width !== frameWidth || canvas.height !== frameHeight) {
        canvas.width = frameWidth;
        canvas.height = frameHeight;
      }
      canvas.style.width = `${px}px`;
      canvas.style.height = `${px}px`;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, frameWidth, frameHeight);
      ctx.drawImage(
        sheet,
        col * frameWidth,
        meta.row * frameHeight,
        frameWidth,
        frameHeight,
        0,
        0,
        frameWidth,
        frameHeight,
      );
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const sheet = sheetRef.current;
    if (!canvas || !sheet || !readyRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { frameWidth, frameHeight, animations } = catSheetMeta;
    const meta = animations[anim];
    const col = Math.min(Math.max(0, frame), meta.frames - 1);
    const px = Math.round(BASE * size);
    canvas.style.width = `${px}px`;
    canvas.style.height = `${px}px`;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, frameWidth, frameHeight);
    ctx.drawImage(
      sheet,
      col * frameWidth,
      meta.row * frameHeight,
      frameWidth,
      frameHeight,
      0,
      0,
      frameWidth,
      frameHeight,
    );
  }, [anim, frame, size]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      width={catSheetMeta.frameWidth}
      height={catSheetMeta.frameHeight}
      style={{ transform: facing === -1 ? 'scaleX(-1)' : undefined }}
      aria-hidden
    />
  );
}

export function petPixelSize(size: number) {
  return Math.round(BASE * size);
}
