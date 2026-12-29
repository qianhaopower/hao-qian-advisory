/*
 * The game on its side in a page that stands upright: for phones that do not turn a page
 * (portrait lock is on, or the page is open inside WeChat). The player is turned by CSS
 * (.lying), and what the engine asks the browser is answered as if the page lay on its side:
 * the window's size, where the canvas is, and where a finger is. It ends by itself when the
 * page does turn.
 *
 * The top of the picture is at the phone's right edge: a point (x, y) of the page is
 * (y, width - x) of the picture.
 */
let wanted = false;
let width = () => 0;
let height = () => 0;

export const lying = () => wanted && width() <= height();

export function lieDown(canvas: HTMLCanvasElement): void {
  if (wanted) return;
  const w = Object.getOwnPropertyDescriptor(window, "innerWidth")!.get!;
  const h = Object.getOwnPropertyDescriptor(window, "innerHeight")!.get!;
  width = () => w.call(window) as number;
  height = () => h.call(window) as number;
  Object.defineProperty(window, "innerWidth", { configurable: true, get: () => (lying() ? height() : width()) });
  Object.defineProperty(window, "innerHeight", { configurable: true, get: () => (lying() ? width() : height()) });

  const rect = canvas.getBoundingClientRect.bind(canvas);
  canvas.getBoundingClientRect = () => (lying() ? new DOMRect(0, 0, height(), width()) : rect());

  const x = Object.getOwnPropertyDescriptor(Touch.prototype, "clientX")!.get!;
  const y = Object.getOwnPropertyDescriptor(Touch.prototype, "clientY")!.get!;
  Object.defineProperty(Touch.prototype, "clientX", {
    configurable: true,
    get(this: Touch) {
      return lying() ? y.call(this) : x.call(this);
    },
  });
  Object.defineProperty(Touch.prototype, "clientY", {
    configurable: true,
    get(this: Touch) {
      return lying() ? width() - x.call(this) : y.call(this);
    },
  });
  wanted = true;
  window.dispatchEvent(new Event("resize"));
}
