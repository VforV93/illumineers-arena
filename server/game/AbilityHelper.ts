import Effects from './ongoingEffects/OngoingEffectLibrary';
import * as GameSystems from './gameSystems/GameSystemLibrary';
import * as Costs from './costs/CostLibrary.js';
import * as AbilityLimit from './core/ability/AbilityLimit';
import StateWatcherLibrary from './stateWatchers/StateWatcherLibrary';

export = {
    limit: AbilityLimit,
    ongoingEffects: Effects,
    costs: Costs,
    immediateEffects: GameSystems,
    stateWatchers: StateWatcherLibrary
};
