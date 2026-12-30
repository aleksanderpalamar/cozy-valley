export const TAP_SLOP = 12;
const PRIMARY_BUTTON = 0;

const silenceNativeClick = (element) =>
  element.addEventListener('touchend', (event) => {
    if (event.cancelable) event.preventDefault();
  });

export const onPress = (element, listener) => {
  silenceNativeClick(element);
  element.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (event.button === PRIMARY_BUTTON) listener();
  });
};

export const onTap = (element, listener) => {
  let start = null;
  const isSameSpot = ({ pointerId, clientX, clientY }) =>
    start?.pointerId === pointerId &&
    Math.hypot(clientX - start.clientX, clientY - start.clientY) <= TAP_SLOP;

  silenceNativeClick(element);
  element.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const { button, pointerId, clientX, clientY } = event;
    start = button === PRIMARY_BUTTON ? { pointerId, clientX, clientY } : null;
  });
  element.addEventListener('pointercancel', () => {
    start = null;
  });
  element.addEventListener('pointerup', (event) => {
    const isTap = isSameSpot(event);
    start = null;
    if (isTap) listener();
  });
};
