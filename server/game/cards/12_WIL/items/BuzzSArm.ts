import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { PlayType, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import * as CostAdjusterFactory from '../../../core/cost/CostAdjusterFactory';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';
import type { IPlayCardActionOverrides } from '../../../core/card/baseClasses/PlayableCard';
import type { PlayCardAction } from '../../../core/ability/PlayCardAction';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CharactersDefeatedThisPhaseWatcher } from '../../../stateWatchers/CharactersDefeatedThisPhaseWatcher';

// rules_text: \Missing Piece\ If a character named Buzz Lightyear was banished this turn, you may play this item for free. \Some Assembly Required\ {E} — You pay 1 {I} less for the next action or item you play this turn.

export default class BuzzSArm extends ItemCard {
    private charactersDefeatedThisPhaseWatcher: CharactersDefeatedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '98_WIL',
            internalName: 'buzz\'s arm',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.charactersDefeatedThisPhaseWatcher = AbilityHelper.stateWatchers.charactersDefeatedThisPhase(registrar, this);
    }

    public override getPlayCardActions(propertyOverrides: IPlayCardActionOverrides = null): PlayCardAction[] {
        const actions = super.getPlayCardActions(propertyOverrides);
        if (
            this.zoneName === ZoneName.Hand &&
            this.charactersDefeatedThisPhaseWatcher?.someUnitDefeatedThisPhase(
                (entry) => entry.character.hasName('Buzz Lightyear')
            )
        ) {
            actions.push(
                this.buildPlayCardAction({
                    playType: PlayType.PlayFromHand,
                    title: '[Missing Piece] If a character named Buzz Lightyear was banished this turn, play this item for free.',
                    costAdjusters: [CostAdjusterFactory.create(this.game, this, { costAdjustType: CostAdjustType.Free })],
                    ...propertyOverrides,
                })
            );
        }
        return actions;
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Some Assembly Required] <EXERT> — You pay 1 <INK_COST> less for the next action or item you play this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'pay 1 less for the next action or item',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    match: (card) => card.isAction() || card.isItem(),
                    limit: AbilityLimit.perRound(1),
                    amount: 1,
                }),
            }),
        });
    }
}
