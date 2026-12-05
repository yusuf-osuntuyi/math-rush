import React, { useRef, useEffect, useState } from 'react';
import { Eraser, PenTool } from 'lucide-react';

interface TutorScratchpadProps {
  active: boolean;
}

export const TutorScratchpad: React.FC<TutorScratchpadProps> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState<'#ffb703' | '#00f5d4' | '#ff4d6d'>('#ffb703');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [active]);

  if (!active) return null;

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setDrawing(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onPointerUp = () => setDrawing(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  return (
    <div className="absolute inset-0 z-20 pointer-events-auto">
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        className="w-full h-full touch-none cursor-crosshair"
      />
      <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-[#090d16]/90 border border-cyber-amber/60 rounded-lg px-2 py-1 shadow-amberGlow">
        <PenTool className="w-3.5 h-3.5 text-cyber-amber" />
        {(['#ffb703', '#00f5d4', '#ff4d6d'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setColor(c)}
            style={{ backgroundColor: c }}
            className={`w-4 h-4 rounded-full border ${
              color === c ? 'border-white scale-110' : 'border-transparent opacity-70'
            }`}
            aria-label="Pick ink color"
          />
        ))}
        <button
          type="button"
          onClick={clearCanvas}
          className="ml-1 px-1.5 py-0.5 rounded border border-cyber-border text-[10px] font-math text-cyber-text hover:text-cyber-coral flex items-center gap-1"
        >
          <Eraser className="w-3 h-3" />
          CLEAR
        </button>
      </div>
    </div>
  );
};
