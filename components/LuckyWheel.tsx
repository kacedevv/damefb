
import React, { useRef, useEffect } from 'react';
import { WheelItem } from '../types';

interface LuckyWheelProps {
  items: WheelItem[];
  rotation: number;
  isSpinning: boolean;
}

const LuckyWheel: React.FC<LuckyWheelProps> = ({ items, rotation, isSpinning }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getSliceColor = (index: number, total: number) => {
    // 12 distinct high-contrast hues
    const hues = [0, 30, 60, 100, 150, 190, 220, 260, 290, 320, 340, 15];
    const hue = hues[index % hues.length];
    
    // Alternate lightness to increase contrast between adjacent slices of similar hue
    const lightness = index % 2 === 0 ? 45 : 30;
    const saturation = 80;
    
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const center = size / 2;
    const radius = size / 2 - 10;
    const sliceAngle = (2 * Math.PI) / (items.length || 1);

    ctx.clearRect(0, 0, size, size);

    if (items.length === 0) {
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, 2 * Math.PI);
      ctx.fillStyle = '#18181b';
      ctx.fill();
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 4;
      ctx.stroke();
      
      ctx.fillStyle = '#71717a';
      ctx.font = 'bold 24px "Chakra Petch"';
      ctx.textAlign = 'center';
      ctx.fillText('HỆ THỐNG TRỐNG', center, center);
      return;
    }

    items.forEach((item, i) => {
      const angle = i * sliceAngle;
      
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, angle, angle + sliceAngle);
      ctx.fillStyle = getSliceColor(i, items.length);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(center, center);
      const midAngle = angle + sliceAngle / 2;
      ctx.rotate(midAngle);
      
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 4;
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.font = items.length > 30 ? '10px "Chakra Petch"' : 'bold 15px "Chakra Petch"';
      
      const text = item.label.length > 12 ? item.label.substring(0, 10) + '..' : item.label;
      
      const normalizedAngle = midAngle % (Math.PI * 2);
      if (normalizedAngle > Math.PI / 2 && normalizedAngle < (3 * Math.PI) / 2) {
        ctx.rotate(Math.PI);
        ctx.textAlign = 'left';
        ctx.fillText(text, -radius + 40, 6);
      } else {
        ctx.textAlign = 'right';
        ctx.fillText(text, radius - 40, 6);
      }
      
      ctx.restore();
    });

    // Outer Decoration
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 10;
    ctx.stroke();

    // Rivets
    const dotCount = Math.max(items.length, 16);
    for (let i = 0; i < dotCount; i++) {
        const dotAngle = (i * Math.PI * 2) / dotCount;
        ctx.beginPath();
        ctx.arc(
            center + Math.cos(dotAngle) * (radius - 5),
            center + Math.sin(dotAngle) * (radius - 5),
            4, 0, Math.PI * 2
        );
        ctx.fillStyle = '#ffffff';
        ctx.fill();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(center, center, 30, 0, 2 * Math.PI);
    ctx.fillStyle = '#18181b';
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(center, center, 10, 0, 2 * Math.PI);
    ctx.fillStyle = '#ef4444';
    ctx.fill();

  }, [items]);

  return (
    <div className="relative w-full max-w-[420px] aspect-square mx-auto">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-5 z-20 pointer-events-none">
        <div className="w-12 h-14 bg-white p-1 shadow-[0_0_20px_rgba(239,68,68,0.5)]" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }}>
          <div className="w-full h-full bg-red-600" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }}></div>
        </div>
      </div>

      <div 
        className="wheel-container w-full h-full rounded-full border-[12px] border-zinc-900 shadow-[0_0_80px_rgba(220,38,38,0.2)] relative overflow-hidden"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <canvas 
          ref={canvasRef} 
          width={800} 
          height={800} 
          className="w-full h-full"
        />
      </div>
    </div>
  );
};

export default LuckyWheel;
