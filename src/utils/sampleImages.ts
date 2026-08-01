/**
 * Generates sample high-resolution images dynamically in browser canvas for testing
 */
export function generateSampleFiles(): Promise<File[]> {
  const samples = [
    { name: 'Sample_Landscape_4K.jpg', width: 3840, height: 2160, type: 'landscape' },
    { name: 'Sample_Portrait_Studio.jpg', width: 1080, height: 1350, type: 'portrait' },
    { name: 'Sample_Architecture_Design.png', width: 2048, height: 2048, type: 'architecture' },
  ];

  return Promise.all(
    samples.map((s) => {
      return new Promise<File>((resolve) => {
        const canvas = document.createElement('canvas');
        canvas.width = s.width;
        canvas.height = s.height;
        const ctx = canvas.getContext('2d')!;

        if (s.type === 'landscape') {
          // Sky & sunset gradient
          const sky = ctx.createLinearGradient(0, 0, 0, s.height * 0.7);
          sky.addColorStop(0, '#0f172a');
          sky.addColorStop(0.4, '#4338ca');
          sky.addColorStop(0.7, '#c026d3');
          sky.addColorStop(1, '#f97316');
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, s.width, s.height);

          // Sun
          ctx.beginPath();
          ctx.arc(s.width * 0.7, s.height * 0.55, s.height * 0.12, 0, Math.PI * 2);
          ctx.fillStyle = '#fef08a';
          ctx.fill();

          // Mountain Silhouette
          ctx.beginPath();
          ctx.moveTo(0, s.height);
          ctx.lineTo(s.width * 0.2, s.height * 0.45);
          ctx.lineTo(s.width * 0.45, s.height * 0.7);
          ctx.lineTo(s.width * 0.75, s.height * 0.35);
          ctx.lineTo(s.width, s.height * 0.6);
          ctx.lineTo(s.width, s.height);
          ctx.fillStyle = '#090d16';
          ctx.fill();
        } else if (s.type === 'portrait') {
          // Studio background
          const bg = ctx.createRadialGradient(
            s.width / 2, s.height / 2, 50,
            s.width / 2, s.height / 2, s.width * 0.8
          );
          bg.addColorStop(0, '#6366f1');
          bg.addColorStop(0.5, '#1e1b4b');
          bg.addColorStop(1, '#09090b');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, s.width, s.height);

          // Abstract studio orb
          ctx.beginPath();
          ctx.arc(s.width / 2, s.height / 2 - 100, 260, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(236, 72, 153, 0.4)';
          ctx.fill();
        } else {
          // Geometric Architecture Blueprint
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(0, 0, s.width, s.height);

          // Grid lines
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.lineWidth = 4;
          const gridSize = 128;

          for (let x = 0; x <= s.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, s.height);
            ctx.stroke();
          }
          for (let y = 0; y <= s.height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(s.width, y);
            ctx.stroke();
          }

          // Circles
          ctx.beginPath();
          ctx.arc(s.width / 2, s.height / 2, s.width * 0.3, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 12;
          ctx.stroke();
        }

        // Add Watermark label text
        ctx.font = `bold ${Math.round(s.width * 0.035)}px sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fillText(`PIXELCRAFT SAMPLE • ${s.width}x${s.height}`, s.width * 0.05, s.height * 0.93);

        const mime = s.name.endsWith('.png') ? 'image/png' : 'image/jpeg';
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], s.name, { type: mime });
            resolve(file);
          }
        }, mime, 0.95);
      });
    })
  );
}
