import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Renders the certificate element inside a clean, isolated 1123x794 iframe
 * (free of Tailwind v4 oklch/oklab/color-mix CSS) and captures it at 2x resolution.
 */
async function captureCertificateCanvas(element) {
  if (!element) {
    throw new Error('Certificate element not ready for export.');
  }

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.left = '0';
  iframe.style.top = '0';
  iframe.style.width = '1123px';
  iframe.style.height = '794px';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  iframe.style.zIndex = '-9999';
  document.body.appendChild(iframe);

  try {
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!iframeDoc) {
      throw new Error('Could not initialize export frame.');
    }

    // Collect Google Fonts links from the parent document if present
    const fontLinks = Array.from(
      document.querySelectorAll('link[rel="stylesheet"][href*="fonts.googleapis.com"]')
    )
      .map((link) => `<link rel="stylesheet" href="${link.href}" />`)
      .join('\n');

    iframeDoc.open();
    iframeDoc.write(`<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    ${fontLinks}
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      html, body {
        margin: 0;
        padding: 0;
        width: 1123px;
        height: 794px;
        overflow: hidden;
        background: transparent;
      }
    </style>
  </head>
  <body></body>
</html>`);
    iframeDoc.close();

    const clonedNode = iframeDoc.importNode(element, true);
    clonedNode.style.margin = '0';
    iframeDoc.body.appendChild(clonedNode);

    // Wait for fonts (with a short timeout so offline environments never stall)
    if (iframeDoc.fonts && iframeDoc.fonts.ready) {
      await Promise.race([
        iframeDoc.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    }

    // Ensure all embedded images (logo / signature) are decoded
    const images = Array.from(clonedNode.querySelectorAll('img'));
    await Promise.all(
      images.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
          setTimeout(resolve, 1000);
        });
      })
    );

    const canvas = await html2canvas(clonedNode, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: null,
      width: 1123,
      height: 794,
      windowWidth: 1123,
      windowHeight: 794,
      x: 0,
      y: 0,
      scrollX: 0,
      scrollY: 0,
      logging: false,
    });

    return canvas;
  } finally {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }
}

export function buildSafeFileName(studentName, certificateId, ext) {
  const cleanName = (studentName || 'Student')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const cleanId = (certificateId || 'CERT')
    .trim()
    .replace(/[^a-zA-Z0-9-]+/g, '_');
  return `${cleanName || 'Certificate'}_${cleanId}.${ext}`;
}

export async function downloadCertificateAsPNG(element, studentName, certificateId) {
  const canvas = await captureCertificateCanvas(element);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1.0));
  if (!blob) {
    throw new Error('Failed to encode PNG image.');
  }

  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = buildSafeFileName(studentName, certificateId, 'png');
  link.href = blobUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
}

export async function downloadCertificateAsPDF(element, studentName, certificateId) {
  const canvas = await captureCertificateCanvas(element);
  const imgData = canvas.toDataURL('image/png', 1.0);
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // Exact A4 landscape dimensions: 297mm x 210mm
  pdf.addImage(imgData, 'PNG', 0, 0, 297, 210, undefined, 'FAST');
  pdf.save(buildSafeFileName(studentName, certificateId, 'pdf'));
}
