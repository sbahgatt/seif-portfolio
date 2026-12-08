import { boot } from './common'
import '../styles/cv.css'

boot()
document.querySelector<HTMLButtonElement>('[data-print]')?.addEventListener('click', () => print())
