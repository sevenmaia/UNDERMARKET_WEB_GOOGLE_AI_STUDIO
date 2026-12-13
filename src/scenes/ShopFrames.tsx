import React, { useEffect, useRef, useState } from 'react';
import { frameRects } from './shopLights';
import './shopFrames.css';

const portrait = '/sprites/box07/familia.png';
const slots = ['Retrato da família Carvalho', 'Certificado 1', 'Certificado 2'];

function storeFrame(slot: number, value?: File | null): Promise<File | undefined> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('undermarket-box07', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('certificados');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('certificados', value === undefined ? 'readonly' : 'readwrite');
      const store = tx.objectStore('certificados');
      const read = store.get(slot);
      if (value === null) store.delete(slot);
      else if (value) store.put(value, slot);
      tx.oncomplete = () => resolve(value === undefined ? read.result : value ?? undefined);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

type Props = { layout: { W: number; H: number; shelfX: number; doorX: number; wallTop: number };
  certificates: number; off: boolean };

export function ShopFrames({ layout, certificates, off }: Props) {
  const [active, setActive] = useState(0);
  const [urls, setUrls] = useState<Record<number, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const resources = useRef(new Map<number, string>());
  const { W, H, shelfX, doorX, wallTop } = layout;
  const gap = shelfX - doorX - 77;
  const frames = frameRects(Math.round(shelfX - gap / 2), wallTop + 49, gap);
  const src = active === 0 ? portrait : urls[active];

  function show(slot: number, file?: File) {
    const old = resources.current.get(slot);
    if (old) URL.revokeObjectURL(old);
    const url = file ? URL.createObjectURL(file) : '';
    resources.current.set(slot, url);
    setUrls(prev => ({ ...prev, [slot]: url }));
  }

  useEffect(() => {
    let mounted = true;
    const cache = resources.current;
    for (const slot of [1, 2]) {
      storeFrame(slot).then(file => {
        if (mounted && file && !cache.has(slot)) show(slot, file);
      }).catch(() => { if (mounted) setError('Armazenamento local indisponível.'); });
    }
    return () => {
      mounted = false;
      cache.forEach(url => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  async function change(file: File | null) {
    setBusy(true);
    setError('');
    try {
      if (file) {
        if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
          setError('Escolha um PNG, JPG ou WebP de até 10 MB.');
          return;
        }
        const bitmap = await createImageBitmap(file);
        bitmap.close();
      }
      const saved = await storeFrame(active, file);
      show(active, saved);
    } catch {
      setError('Não foi possível abrir ou salvar a imagem neste navegador.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    {frames.map(({x,y,w,h}, i) => (
      <button key={i} type="button" className="box-frame" aria-label={slots[i]} title={slots[i]}
        style={{left: x/W*100+'%', top: y/H*100+'%', width: w/W*100+'%', height: h/H*100+'%'}}
        onClick={() => { setActive(i); setError(''); dialog.current?.showModal(); }}>
        {urls[i] && <img src={urls[i]} alt="" style={{filter: off ? 'brightness(.4)' : undefined}} />}
        {i > certificates && !urls[i] && <span aria-hidden="true">+</span>}
      </button>
    ))}
    <dialog ref={dialog} className="box-zoom" aria-labelledby="box-frame-name"
      onKeyDown={e => e.stopPropagation()} onClick={e => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}>
      <div>
        <div className="box-zoom-head"><strong id="box-frame-name">{slots[active]}</strong>
          <button type="button" onClick={() => dialog.current?.close()}>Fechar ×</button>
        </div>
        {src ? <img src={src} alt={slots[active]} /> :
          <div className="box-empty">{active <= certificates ? 'Certificado de demonstração' : 'Espaço para certificado'}</div>}
        {active > 0 && <>
          <p>PNG, JPG ou WebP de até 10 MB. A imagem fica neste navegador e aparece na oficina e na biblioteca.</p>
          <input hidden ref={input} type="file" accept="image/png,image/jpeg,image/webp" onChange={e => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void change(file);
          }} />
          <button type="button" disabled={busy} onClick={() => input.current?.click()}>
            {src ? 'Trocar imagem' : 'Adicionar certificado'}
          </button>
          {src && <button type="button" disabled={busy} onClick={() => {
            if (window.confirm('Remover este certificado do navegador?')) void change(null);
          }}>Remover</button>}
          {error && <p role="alert">{error}</p>}
        </>}
      </div>
    </dialog>
  </>;
}
