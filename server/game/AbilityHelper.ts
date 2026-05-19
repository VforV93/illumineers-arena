import Effects from './ongoingEffects/OngoingEffectLibrary';
import * as GameSystems from './gameSystems/GameSystemLibrary';
import * as Costs from './costs/CostLibrary.js';
import StateWatcherLibrary from './stateWatchers/StateWatcherLibrary';

export = {
    ongoingEffects: Effects,
    costs: Costs,
    immediateEffects: GameSystems,
    stateWatchers: StateWatcherLibrary
};
