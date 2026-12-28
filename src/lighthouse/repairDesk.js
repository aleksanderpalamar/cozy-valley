import { kindle, repair } from '../domain/lighthouse/repairs.js';
import { FactId } from '../domain/lore/factIds.js';
import { MomentId } from '../domain/lore/storyIds.js';
import { POINTS, PointId } from '../domain/points.js';
import { PointAction } from '../exploration/pointOptions.js';
import { describeFirstLight, describeMended, isLastGlow } from './repairTalk.js';

export const createRepairDesk = ({ store, open, presenter }) => {
  const settle = (result) => {
    if (result.ok) store.update(result.state);
    else presenter.showFailure(result.reason);
    return result.ok;
  };

  const mend = (pointId, repairId) => {
    if (!settle(repair(store.state, repairId))) return;
    open({ pointId, ...describeMended(store.state, POINTS[pointId]) });
    presenter.showRepair(pointId);
  };

  const showGlow = (page) => open({ pointId: PointId.LIGHTHOUSE_LENS, ...describeFirstLight(page) });

  const light = () => {
    if (!settle(kindle(store.state))) return;
    showGlow(0);
    presenter.showFirstLight();
    presenter.showFind({ newFacts: [FactId.GENTLE_LIGHT], itemId: null });
  };

  const watch = (page) => {
    showGlow(page);
    if (isLastGlow(page)) presenter.showMoment(MomentId.FIRST_LIGHT);
  };

  return {
    perform({ type, repairId, page }, pointId) {
      switch (type) {
        case PointAction.MEND:
          return mend(pointId, repairId);
        case PointAction.KINDLE:
          return light();
        default:
          return watch(page);
      }
    },
  };
};
