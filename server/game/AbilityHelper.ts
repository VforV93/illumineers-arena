import Effects from './ongoingEffects/OngoingEffectLibrary';
import * as GameSystems from './gameSystems/GameSystemLibrary';
// import StateWatcherLibrary from './stateWatchers/StateWatcherLibrary';
import * as Costs from './costs/CostLibrary.js';
import { AbilityLimitInstance } from './core/ability/AbilityLimit';

export = {
    limit: AbilityLimitInstance,
    ongoingEffects: Effects,
    costs: Costs,
    immediateEffects: GameSystems,
    // stateWatchers: StateWatcherLibrary
};
