import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ChevronLeft, ChevronRight, Trash2, Download, Plus } from 'lucide-react';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

type Item = { id: string; name: string; data: ArrayBuffer; pages: number; thumb: string };

async function preview(data: ArrayBuffer) {
  const task = pdfjs.getDocument({ data: data.slice(0) });
  try {
    const page = await (await task.promise).getPage(1);
    const viewport = page.getViewport({ scale: 160 / page.getViewport({ scale: 1 }).width });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvas, canvasContext: canvas.getContext('2d')!, viewport }).promise;
    return canvas.toDataURL();
  } catch {
    return '';
  } finally {
    task.destroy();
  }
}

const button = 'inline-flex items-center gap-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold px-8 py-4 text-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export default function MergePdfTool(_props: { onResult?: unknown; onReset?: unknown }) {
  const [items, setItems] = useState<Item[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState('');
  const [url, setUrl] = useState('');
  const [dragged, setDragged] = useState<number | null>(null);

  const add = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length || busy) return;
    setBusy('Reading files...');
    const failed: string[] = [];
    for (const file of files) {
      try {
        const data = await file.arrayBuffer();
        const pages = (await PDFDocument.load(data)).getPageCount();
        const thumb = await preview(data);
        setItems(prev => [...prev, { id: crypto.randomUUID(), name: file.name, data, pages, thumb }]);
      } catch {
        failed.push(`${file.name}: not a readable PDF (it may be damaged or password-protected)`);
      }
    }
    setErrors(failed);
    setBusy('');
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    setItems(next);
  };

  const merge = async () => {
    setBusy('Merging...');
    setErrors([]);
    try {
      const out = await PDFDocument.create();
      for (const item of items) {
        const source = await PDFDocument.load(item.data);
        (await out.copyPages(source, source.getPageIndices())).forEach(p => out.addPage(p));
      }
      setUrl(URL.createObjectURL(new Blob([await out.save()], { type: 'application/pdf' })));
    } catch {
      setErrors(['Merge failed. Remove the last added file and try again.']);
    }
    setBusy('');
  };

  const reset = () => {
    URL.revokeObjectURL(url);
    setUrl('');
    setItems([]);
    setErrors([]);
  };

  const picker = (label: React.ReactNode, className: string) => (
    <label className={className}>
      {label}
      <input type="file" accept="application/pdf,.pdf" multiple className="sr-only"
        onChange={e => { add(e.target.files); e.target.value = ''; }} />
    </label>
  );

  return (
    <div className="min-h-[60vh] text-center space-y-6"
      onDragOver={e => e.preventDefault()}
      onDrop={e => { e.preventDefault(); if (!url) add(e.dataTransfer.files); }}>
      {errors.map(message => <p key={message} role="alert" className="text-red-500">{message}</p>)}

      {url ? (
        <div className="space-y-4 py-16">
          <h3 className="text-2xl font-bold">Your PDF is ready</h3>
          <a href={url} download="merged.pdf" className={button}><Download className="h-5 w-5" />Download merged PDF</a>
          <div><button onClick={reset} className="underline">Merge more files</button></div>
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 space-y-4">
          {picker('Select PDF files', button)}
          <p className="text-muted-foreground">or drop PDFs here</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap justify-center gap-4">
            {items.map((item, i) => (
              <div key={item.id} draggable={!busy}
                onDragStart={() => setDragged(i)}
                onDragEnd={() => setDragged(null)}
                onDrop={e => { if (dragged !== null) { e.preventDefault(); e.stopPropagation(); move(dragged, i); setDragged(null); } }}
                className="w-44 rounded-xl border border-border bg-card p-3 cursor-move">
                <div className="h-48 flex items-center justify-center overflow-hidden">
                  {item.thumb ? <img src={item.thumb} alt="" draggable={false} className="max-h-full shadow" /> : 'No preview'}
                </div>
                <p className="truncate text-sm font-medium mt-2" title={item.name}>{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.pages} pages</p>
                <div className="flex justify-center gap-3 mt-2">
                  <button aria-label="Move left" disabled={!!busy} onClick={() => move(i, i - 1)}><ChevronLeft className="h-5 w-5" /></button>
                  <button aria-label="Remove" disabled={!!busy} onClick={() => setItems(items.filter(x => x.id !== item.id))}><Trash2 className="h-5 w-5" /></button>
                  <button aria-label="Move right" disabled={!!busy} onClick={() => move(i, i + 1)}><ChevronRight className="h-5 w-5" /></button>
                </div>
              </div>
            ))}
          </div>
          {picker(<><Plus className="h-4 w-4" />Add more</>, 'inline-flex items-center gap-2 cursor-pointer underline')}
          <div>
            <button onClick={merge} disabled={!!busy || items.length < 2} className={button}>Merge PDF</button>
            {items.length < 2 && <p className="text-sm text-muted-foreground mt-2">Add one more PDF to merge</p>}
          </div>
        </>
      )}
      {busy && <p role="status">{busy}</p>}
      <p className="text-xs text-muted-foreground">Processed on your device. Files are not uploaded.</p>
    </div>
  );
}
