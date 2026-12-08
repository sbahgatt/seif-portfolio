// Meshes the bust off the main thread, so scrolling never waits for it.
import { meshPharaoh } from './pharaoh-geometry'

self.onmessage = (e: MessageEvent<{ step: number }>) => {
  const m = meshPharaoh(e.data.step)
  ;(self as unknown as Worker).postMessage(m, [m.positions.buffer, m.normals.buffer, m.glow.buffer, m.inlay.buffer, m.ao.buffer, m.cloth.buffer, m.indices.buffer])
}
