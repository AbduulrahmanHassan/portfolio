import { useEffect } from 'react';

export type GalleryImage = { src: string; alt: string; caption: string };

type Props = {
  images: GalleryImage[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
};

export function Lightbox({ images, index, onIndex, onClose }: Props) {
  const image = images[index];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      } else if (event.key === 'ArrowRight') {
        onIndex((index + 1) % images.length);
      } else if (event.key === 'ArrowLeft') {
        onIndex((index - 1 + images.length) % images.length);
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [images.length, index, onClose, onIndex]);

  if (!image) return null;

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={image.alt} onClick={onClose}>
      <div className="lightbox-frame" onClick={(event) => event.stopPropagation()}>
        <img src={image.src} alt={image.alt} />
        <div className="lightbox-bar">
          <p>{image.caption}</p>
          <div>
            {images.length > 1 && (
              <>
                <button type="button" onClick={() => onIndex((index - 1 + images.length) % images.length)}>
                  Previous
                </button>
                <button type="button" onClick={() => onIndex((index + 1) % images.length)}>
                  Next
                </button>
              </>
            )}
            <button type="button" onClick={onClose} autoFocus>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
