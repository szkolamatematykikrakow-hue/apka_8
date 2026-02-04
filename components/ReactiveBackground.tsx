
import React, { useEffect, useRef } from 'react';
import { audioService } from '../services/audioService';

const ReactiveBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];

    class Particle {
      x: number; y: number; size: number; speedX: number; speedY: number; color: string;
      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.color = Math.random() > 0.8 ? '#06b6d4' : '#0a192f';
      }
      update(intensity: number) {
        // Cząsteczki przyspieszają i "drżą" przy większej głośności
        this.x += this.speedX * (1 + intensity * 15);
        this.y += this.speedY * (1 + intensity * 15);
        
        if (intensity > 0.5) {
          this.x += (Math.random() - 0.5) * intensity * 10;
          this.y += (Math.random() - 0.5) * intensity * 10;
        }

        if (this.x > canvas!.width) this.x = 0;
        if (this.x < 0) this.x = canvas!.width;
        if (this.y > canvas!.height) this.y = 0;
        if (this.y < 0) this.y = canvas!.height;
      }
      draw(intensity: number) {
        if (!ctx) return;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = intensity * 25;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size + intensity * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = Array.from({ length: 120 }, () => new Particle());
    };

    window.addEventListener('resize', resize);
    resize();

    const drawGlitchLines = (intensity: number) => {
      if (intensity < 0.1) return;
      ctx.strokeStyle = `rgba(6, 182, 212, ${intensity * 0.3})`;
      ctx.lineWidth = intensity * 2;
      
      for (let i = 0; i < 5; i++) {
        const y = Math.random() * canvas.height;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y + (Math.random() - 0.5) * 50);
        ctx.stroke();
      }
    };

    const drawGrid = (intensity: number) => {
      const step = 40;
      ctx.strokeStyle = `rgba(6, 182, 212, ${0.05 + intensity * 0.1})`;
      ctx.lineWidth = 0.5;
      
      ctx.beginPath();
      for (let x = 0; x < canvas.width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
      }
      for (let y = 0; y < canvas.height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
      }
      ctx.stroke();
    };

    const drawGrain = (intensity: number) => {
      const imageData = ctx.createImageData(canvas.width, canvas.height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        const noise = (Math.random() - 0.5) * (0.5 + intensity * 2);
        data[i] = 255; // R
        data[i + 1] = 255; // G
        data[i + 2] = 255; // B
        data[i + 3] = Math.abs(noise) * 10; // Alpha
      }
      
      ctx.putImageData(imageData, 0, 0);
    };

    const render = () => {
      // Bardziej "cyfrowe" czyszczenie z delikatnym ghostingiem
      ctx.fillStyle = 'rgba(1, 2, 8, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      const intensity = audioService.getVolumeIntensity();
      
      // Globalny flicker - symulacja niestabilnego zasilania
      const flicker = Math.random() > 0.98 ? 0.7 + Math.random() * 0.3 : 1;
      ctx.globalAlpha = flicker;
      
      drawGrid(intensity);
      drawGlitchLines(intensity);

      // RGB shift dla cząsteczek - imitacja starego monitora
      particles.forEach(p => {
        p.update(intensity);
        
        // Rysuj czerwony kanał z przesunięciem
        ctx.save();
        ctx.translate(2, 0);
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.shadowBlur = intensity * 25;
        ctx.shadowColor = '#ff0000';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + intensity * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Zielony kanał
        ctx.save();
        ctx.translate(-1, 1);
        ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
        ctx.shadowBlur = intensity * 25;
        ctx.shadowColor = '#00ff00';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + intensity * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Niebieski kanał (normalny)
        p.draw(intensity);
      });

      // Dynamiczne zakłócenia (grain) - szum
      drawGrain(intensity);

      // Efekt skanowania reagujący na dźwięk - ruchoma linia skanowania
      ctx.fillStyle = `rgba(6, 182, 212, ${intensity * 0.1})`;
      const scanY = (Date.now() / 20) % canvas.height;
      ctx.fillRect(0, scanY, canvas.width, 3 + intensity * 10);
      
      // Dodatkowa linia skanowania dla CRT efektu
      ctx.fillStyle = `rgba(255, 255, 255, ${0.05 + intensity * 0.05})`;
      ctx.fillRect(0, (scanY + 50) % canvas.height, canvas.width, 1);

      ctx.globalAlpha = 1; // Reset alpha
      
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0 opacity-60" />;
};

export default ReactiveBackground;
