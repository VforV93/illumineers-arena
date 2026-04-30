import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { PlayType, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import * as CostAdjusterFactory from '../../../core/cost/CostAdjusterFactory';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { IPlayCardActionOverrides } from '../../../core/card/baseClasses/PlayableCard';
import type { PlayCardAction } from '../../../core/ability/PlayCardAction';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CharactersDefeatedThisPhaseWatcher } from '../../../stateWatchers/CharactersDefeatedThisPhaseWatcher';

// rules_text: I LEARNED FROM THE BEST During your turn, you may play this character for free if an opposing character was banished in a challenge this turn.
// flavor_text: .

export default class LefouOpportunisticFlunky extends CharacterCard {
    private charactersDefeatedThisPhaseWatcher: CharactersDefeatedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '181_URS',
            internalName: 'lefou_opportunistic flunky',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.charactersDefeatedThisPhaseWatcher = AbilityHelper.stateWatchers.charactersDefeatedThisPhase(registrar, this);
    }

    public override getPlayCardActions(propertyOverrides: IPlayCardActionOverrides = null): PlayCardAction[] {
        const actions = super.getPlayCardActions(propertyOverrides);
        if (
            this.zoneName === ZoneName.Hand &&
            this.game?.actionPhaseActivePlayer === this.controller &&
            this.charactersDefeatedThisPhaseWatcher?.someUnitDefeatedThisPhase(
                (entry) =>
                    entry.defeatSourceType === DefeatSourceType.Attack &&
                    entry.controlledBy !== this.controller
            )
        ) {
            actions.push(
                this.buildPlayCardAction({
                    playType: PlayType.PlayFromHand,
                    title: '[I LEARNED FROM THE BEST] Play this character for free if an opposing character was banished in a challenge this turn.',
                    costAdjusters: [CostAdjusterFactory.create(this.game, this, { costAdjustType: CostAdjustType.Free })],
                    ...propertyOverrides,
                })
            );
        }
        return actions;
    }
}
