import { createSilentInput } from './inputEvents.js';
import { TouchAction } from './touchActions.js';

export const createTouchInput = (touchControls) => ({
  ...createSilentInput(),
  onUse: (listener) => touchControls.listen(TouchAction.USE, listener),
  onTool: (listener) => touchControls.listen(TouchAction.TOOL, listener),
  onCancel: (listener) => touchControls.listen(TouchAction.CANCEL, listener),
  readIntent: touchControls.readIntent,
});
