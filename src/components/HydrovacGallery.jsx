import React, { useState } from 'react';
import images from '../utils/tbsImages';

const img = (key) => images[key]?.default ?? '';

const PHOTOS = [
  { src: img('../assets/hydrovac/Hydrovac.jpg'),        alt: 'Hydrovac truck on site' },
  { src: img('../assets/hydrovac/Hydrovac 2.jpg'),      alt: 'Hydrovac excavation' },
  { src: img('../assets/hydrovac/Hydrovac Before.jpg'), alt: 'Site before hydrovac' },
  { src: img('../assets/hydrovac/Hydrovac After.jpg'),  alt: 'Site after hydrovac' },
  { src: img('../assets/hydrovac/Hydrovac Parade.jpg'), alt: 'Hydrovac fleet' },
];

const VIDEOS = [
  { src: img('../assets/hydrovac/hydrovac video.mp4'),    type: 'video/mp4',  label: 'Hydrovac in Action #1' },
  { src: img('../assets/hydrovac/Hydrovac Video 2.mp4'),  type: 'video/mp4',  label: 'Hydrovac in Action #2' },
  { src: img('../assets/hydrovac/Hydrovac Video 3.MOV'),  type: 'video/mp4',  label: 'Hydrovac in Action #3' },
  { src: img('../assets/hydrovac/Hydrovac Video 4.mov'),  type: 'video/mp4',  label: 'Hydrovac in Action #4' },
  { src: img('../assets/hydrovac/Hydrovac Video 5.mov'),  type: 'video/mp4',  label: 'Hydrovac in Action #5' },
];

export default function HydrovacGallery() {
  const [lightbox, setLightbox] = useState(null); // { type: 'photo'|'video', index }

  const openPhoto = (i) => setLightbox({ type: 'photo', index: i });
  const openVideo = (i) => setLightbox({ type: 'video', index: i });
  const close = () => setLightbox(null);

  const shift = (dir) => {
    if (!lightbox) return;
    const arr = lightbox.type === 'photo' ? PHOTOS : VIDEOS;
    setLightbox({ ...lightbox, index: (lightbox.index + dir + arr.length) % arr.length });
  };

  return (
    <div className="hv-gallery">

      {/* Photo grid */}
      <div className="hv-gallery__header">
        <span className="hv-gallery__eyebrow">Real Work. Real Results.</span>
        <h2 className="hv-gallery__title">Hydrovac Photo Gallery</h2>
      </div>
      <div className="hv-gallery__grid">
        {PHOTOS.map((p, i) => (
          <button key={i} className="hv-gallery__thumb" onClick={() => openPhoto(i)} aria-label={p.alt}>
            <img src={p.src} alt={p.alt} loading="lazy" />
            <span className="hv-gallery__zoom">🔍</span>
          </button>
        ))}
      </div>

      {/* Video section */}
      <div className="hv-gallery__header hv-gallery__header--video">
        <span className="hv-gallery__eyebrow">See It For Yourself</span>
        <h2 className="hv-gallery__title">Hydrovac in Action</h2>
        <p className="hv-gallery__sub">Watch our hydrovac trucks at work — precision excavation without damaging underground utilities.</p>
      </div>
      <div className="hv-gallery__video-grid">
        {VIDEOS.map((v, i) => (
          <button key={i} className="hv-gallery__video-thumb" onClick={() => openVideo(i)} aria-label={v.label}>
            <video src={v.src} muted playsInline preload="metadata" className="hv-gallery__video-preview" />
            <div className="hv-gallery__play-overlay">
              <span className="hv-gallery__play-icon">▶</span>
              <span className="hv-gallery__video-label">{v.label}</span>
            </div>
          </button>
        ))}
      </div>

      {/* CTA strip */}
      <div className="hv-gallery__cta-strip">
        <p className="hv-gallery__cta-text">Ready to schedule hydrovac excavation for your project?</p>
        <a href="/hydrovac-services" className="hv-gallery__cta-btn">Schedule Hydrovac Services →</a>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="hv-lightbox" onClick={close}>
          <button className="hv-lightbox__close" onClick={close} aria-label="Close">✕</button>
          <button className="hv-lightbox__nav hv-lightbox__nav--prev" onClick={(e) => { e.stopPropagation(); shift(-1); }} aria-label="Previous">‹</button>
          <div className="hv-lightbox__content" onClick={(e) => e.stopPropagation()}>
            {lightbox.type === 'photo' ? (
              <img src={PHOTOS[lightbox.index].src} alt={PHOTOS[lightbox.index].alt} className="hv-lightbox__img" />
            ) : (
              <video
                key={lightbox.index}
                src={VIDEOS[lightbox.index].src}
                controls
                autoPlay
                playsInline
                className="hv-lightbox__video"
              />
            )}
            <p className="hv-lightbox__caption">
              {lightbox.type === 'photo' ? PHOTOS[lightbox.index].alt : VIDEOS[lightbox.index].label}
            </p>
          </div>
          <button className="hv-lightbox__nav hv-lightbox__nav--next" onClick={(e) => { e.stopPropagation(); shift(1); }} aria-label="Next">›</button>
        </div>
      )}
    </div>
  );
}
