// Example scene pack (also the reference for the contract in GEMINI_PACKET.md): a chapter title card.
const INK = '#2a1a1f';
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const backOut = u => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

export default {
  name: 'Chapter cards',
  scenes: [
    {
      id: 'chapter_title_card',
      name_vi: 'Thẻ tên chương',
      dur: 3,
      doc: 'big chapter title card between chapters: "CHAPTER 2" stamp over a burst, with the chapter name under it',
      params: { label: 'CHAPTER 2', title: 'THE TREASURY HEIST', color: '#b91c1c' },
      render(ctx, t, p) {
        const W = 1920, H = 1080;
        const g = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 1100); g.addColorStop(0, '#fde68a'); g.addColorStop(1, '#b45309');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.15); ctx.fillStyle = 'rgba(255,255,255,.12)';
        for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1400, -120); ctx.lineTo(1400, 120); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        const s = backOut(t / 0.5);
        ctx.save(); ctx.translate(W / 2, 430); ctx.rotate(-0.05); ctx.scale(s, s);
        ctx.font = '900 150px "DejaVu Sans", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const w = ctx.measureText(p.label).width + 120;
        ctx.fillStyle = p.color; ctx.strokeStyle = INK; ctx.lineWidth = 14;
        ctx.beginPath(); ctx.roundRect(-w / 2, -110, w, 220, 28); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.fillText(p.label, 0, 8); ctx.restore();
        ctx.globalAlpha = clamp((t - 0.6) / 0.4);
        ctx.font = '900 84px "DejaVu Sans", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.fillStyle = '#fff';
        ctx.strokeText(p.title, W / 2, 680); ctx.fillText(p.title, W / 2, 680); ctx.globalAlpha = 1;
      },
    },
  ],
};
