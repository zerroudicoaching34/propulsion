import type * as THREE from 'three'
import { download } from './common'

const gl = () => (window as unknown as { __s2gl?: THREE.WebGLRenderer }).__s2gl

/** Capture haute définition du canvas 3D (rendu à une densité de pixels plus élevée). */
export async function captureHD(name = 's2-capture.png', ratio = 2.5) {
  const r = gl()
  if (!r) return
  const prev = r.getPixelRatio()
  r.setPixelRatio(ratio)
  await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)))
  await new Promise((res) => requestAnimationFrame(res))
  const blob = await new Promise<Blob | null>((res) => r.domElement.toBlob(res, 'image/png'))
  r.setPixelRatio(prev)
  if (blob) download(name, blob, 'image/png')
}

/** Enregistrement vidéo du canvas (WebM via MediaRecorder) pendant la lecture de la visite. */
export function recordCanvas(seconds: number, onDone: () => void) {
  const r = gl()
  if (!r || !('MediaRecorder' in window)) { onDone(); return null }
  const stream = r.domElement.captureStream(30)
  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) ?? 'video/webm'
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 12_000_000 })
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  rec.onstop = () => { download('s2-visite-cinematique.webm', new Blob(chunks, { type: 'video/webm' })); onDone() }
  rec.start(500)
  const timer = setTimeout(() => rec.state !== 'inactive' && rec.stop(), seconds * 1000 + 300)
  return () => { clearTimeout(timer); if (rec.state !== 'inactive') rec.stop() }
}
