'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

type Pick = 'keep' | 'best' | 'skip';
type Decision = { photo: number; pick: Pick };
const photos = Array.from({ length: 50 }, (_, index) => ({ id: index, src: `/wonhee-${String(index + 1).padStart(2, '0')}.${index < 12 ? 'png' : 'jpg'}`, alt: `ウォンヒの写真 ${index + 1}` }));

export default function Home() {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [showAlbum, setShowAlbum] = useState(false);
  const [ready, setReady] = useState(false);
  const start = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const saved = localStorage.getItem('wonhee-pick-decisions');
    if (saved) { try { setDecisions(JSON.parse(saved)); } catch { /* start fresh */ } }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem('wonhee-pick-decisions', JSON.stringify(decisions)); }, [decisions, ready]);

  const current = photos[decisions.length];
  const finished = decisions.length >= photos.length;
  const savedPhotos = decisions.filter((item) => item.pick !== 'skip');

  function choose(pick: Pick) {
    if (!current) return;
    const exit = pick === 'skip' ? -520 : pick === 'keep' ? 520 : 0;
    setDrag(pick === 'best' ? { x: 0, y: -620 } : { x: exit, y: 20 });
    window.setTimeout(() => { setDecisions((items) => [...items, { photo: current.id, pick }]); setDrag({ x: 0, y: 0 }); }, 210);
  }
  function undo() { if (decisions.length) { setDecisions((items) => items.slice(0, -1)); setShowAlbum(false); } }
  function reset() { setDecisions([]); setShowAlbum(false); }
  function pointerDown(event: React.PointerEvent) { if (!current) return; start.current = { x: event.clientX, y: event.clientY }; setDragging(true); event.currentTarget.setPointerCapture(event.pointerId); }
  function pointerMove(event: React.PointerEvent) { if (dragging) setDrag({ x: event.clientX - start.current.x, y: event.clientY - start.current.y }); }
  function pointerUp() {
    if (!dragging) return; setDragging(false);
    if (drag.y < -100 && Math.abs(drag.y) > Math.abs(drag.x)) choose('best');
    else if (drag.x > 100) choose('keep'); else if (drag.x < -100) choose('skip'); else setDrag({ x: 0, y: 0 });
  }

  const tilt = drag.x / 28;
  const keepOpacity = Math.max(0, Math.min(1, drag.x / 110));
  const skipOpacity = Math.max(0, Math.min(1, -drag.x / 110));
  const bestOpacity = Math.max(0, Math.min(1, -drag.y / 110));

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setShowAlbum(false)} aria-label="ピック画面へ"><span className="brand-dot">W</span><span>WONHEE PICK</span></button>
        <button className="album-button" onClick={() => setShowAlbum(true)}><span>♡</span> ALBUM <b>{savedPhotos.length}</b></button>
      </header>
      {showAlbum ? (
        <section className="album-view">
          <div className="album-heading"><div><p className="eyebrow">MY COLLECTION</p><h1>わたしのウォンヒ</h1><p>{savedPhotos.length}枚の写真を保存しました</p></div><button className="close-album" onClick={() => setShowAlbum(false)}>ピックに戻る</button></div>
          {savedPhotos.length ? <div className="photo-grid">{savedPhotos.map((item) => <figure key={item.photo} className={item.pick === 'best' ? 'best-photo' : ''}><Image src={photos[item.photo].src} alt={photos[item.photo].alt} fill sizes="(max-width: 600px) 50vw, 260px" />{item.pick === 'best' && <figcaption>BEST ♡</figcaption>}</figure>)}</div> : <div className="empty-album"><span>♡</span><h2>まだ写真がありません</h2><p>右か上にスワイプして、好きな写真を集めよう。</p></div>}
        </section>
      ) : (
        <section className="picker-view">
          <div className="intro"><div><p className="eyebrow">CHOOSE YOUR FAVORITES</p><h1>今日のウォンヒ、<br />どれを残す？</h1></div><p className="progress-label">{Math.min(decisions.length + 1, photos.length)} <span>/ {photos.length}</span></p></div>
          {!finished && current ? (
            <div className="card-stage">
              {photos.slice(decisions.length + 1, decisions.length + 3).reverse().map((photo, index) => <div className={`photo-card back-card back-${index}`} key={photo.id}><Image src={photo.src} alt="" fill sizes="440px" /></div>)}
              <div className={`photo-card active-card ${dragging ? 'dragging' : ''}`} style={{ transform: `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${tilt}deg)` }} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}>
                <Image src={current.src} alt={current.alt} fill priority sizes="(max-width: 600px) 86vw, 440px" draggable={false} />
                <span className="swipe-stamp stamp-skip" style={{ opacity: skipOpacity }}>SKIP</span><span className="swipe-stamp stamp-keep" style={{ opacity: keepOpacity }}>KEEP ♡</span><span className="swipe-stamp stamp-best" style={{ opacity: bestOpacity }}>BEST ♡</span>
                <div className="card-caption"><span>WONHEE</span><small>MY FAVORITE MOMENT</small></div>
              </div>
            </div>
          ) : <div className="finish-card"><span className="finish-heart">♡</span><p className="eyebrow">ALL PICKED!</p><h2>今日の推しが<br />決まりました</h2><p>{savedPhotos.length}枚をアルバムに保存しました。</p><button onClick={() => setShowAlbum(true)}>アルバムを見る</button><button className="text-button" onClick={reset}>もう一度選ぶ</button></div>}
          <div className="controls" aria-label="写真を選ぶ"><button className="control undo" onClick={undo} disabled={!decisions.length} aria-label="ひとつ戻る">↶</button><button className="control skip" onClick={() => choose('skip')} disabled={finished} aria-label="見送る">×</button><button className="control best" onClick={() => choose('best')} disabled={finished} aria-label="ベストにする">★</button><button className="control keep" onClick={() => choose('keep')} disabled={finished} aria-label="保存する">♡</button></div>
          <div className="hints"><span>← SKIP</span><span>↑ BEST</span><span>KEEP →</span></div>
        </section>
      )}
      <footer>FOR PERSONAL FAN USE · PHOTOS STAY IN THIS EXPERIENCE</footer>
    </main>
  );
}
