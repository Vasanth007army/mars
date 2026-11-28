import React, { useEffect, useRef, useState } from 'react';
import { CertificateCanvas } from './CertificateCanvas';

/**
 * Responsive A4 landscape preview frame.
 * Scales the 1123x794 canvas cleanly to fit any container width without distortion,
 * while optionally keeping an unscaled export target for pixel-perfect PNG/PDF export.
 */
export default function CertificatePreviewFrame({ data, styleConfig, exportRef }) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.6);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(Math.min(1, width / 1123));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scaledHeight = Math.round(794 * scale);

  return (
    <>
      <div
        ref={containerRef}
        className="w-full overflow-hidden rounded-xl border border-white/15 bg-slate-950/80 shadow-2xl"
        style={{ height: `${scaledHeight}px` }}
      >
        <div
          style={{
            width: '1123px',
            height: '794px',
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <CertificateCanvas data={data} styleConfig={styleConfig} />
        </div>
      </div>

      {/* Hidden unscaled 1:1 A4 landscape source node for isolated iframe export */}
      {exportRef && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-10000px',
            top: '0',
            width: '1123px',
            height: '794px',
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          <CertificateCanvas ref={exportRef} data={data} styleConfig={styleConfig} />
        </div>
      )}
    </>
  );
}
