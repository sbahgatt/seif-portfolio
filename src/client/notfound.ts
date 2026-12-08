import { boot, whenReady, stacked, reducedMotion } from './common'
import '../styles/home.css'

boot()
// As on the home page: the 3D arrives when the browser is idle, or on phones at the first touch or scroll.
whenReady(() => { import('./scene/lost-world').then((m) => m.startLost()) }, !stacked() || reducedMotion())
