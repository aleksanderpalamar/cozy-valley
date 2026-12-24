import { createStickTracker } from '../input/stick.js';

export const createStick = (base) => {
  const knob = base.querySelector('#stick-knob');
  const tracker = createStickTracker();

  const offsetOf = ({ clientX, clientY }) => {
    const { left, top, width, height } = base.getBoundingClientRect();
    return { x: clientX - left - width / 2, y: clientY - top - height / 2 };
  };
  const render = () => {
    const { x, y } = tracker.knob;
    knob.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  };
  const release = ({ pointerId }) => {
    tracker.release(pointerId);
    render();
  };

  base.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (tracker.press(event.pointerId, offsetOf(event))) base.setPointerCapture(event.pointerId);
    render();
  });
  base.addEventListener('pointermove', (event) => {
    tracker.move(event.pointerId, offsetOf(event));
    render();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) =>
    base.addEventListener(type, release),
  );

  return {
    readIntent: () => tracker.intent,
    reset() {
      tracker.reset();
      render();
    },
  };
};
