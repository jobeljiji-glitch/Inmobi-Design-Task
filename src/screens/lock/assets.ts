/**
 * Lock-screen images. Built from the one image module (src/screens/shared/images.ts), so LS1's hero is the
 * exact same file (same srcset + sizes) as A1's: once the lock screen has it, A1 opens with no new request.
 */
import { familySrc, flatlaySrc, renderSrc } from '../shared/images'

export const lockImages = {
  /** 03: LS1, LS2 and LS3 (06 has a busy top, so it never sits behind the clock). */
  look: renderSrc('03-sangeet-j1'),
  /** 07: the family photo, his own wallpaper. If it ever goes missing the warm gradient token shows. */
  family: familySrc,
  /** 08: flat-lay of the jacket over the kurta, for hide-my-photo mode. */
  flatlay: flatlaySrc,
}
