import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';
import { modifyCost } from '../../../ongoingEffects/ModifyCost';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

// rules_text: STOMPIN' TIME! During your turn, if you've played 3 or more actions this turn, you may play this character for free. RAAAWR! When you play this character, ready chosen character. They can't quest for the rest of this turn.
export default class LiloCausingAnUproar extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '137_JAF',
            internalName: 'lilo_causing an uproar',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[STOMPIN\' TIME!] During your turn, if you\'ve played 3 or more actions this turn, you may play this character for free.',
            condition: (context) =>
                context.game.actionPhaseActivePlayer === context.source.owner &&
                this.cardsPlayedThisPhaseWatcher.getCardsPlayed(
                    (e) => e.playedBy === context.player && e.card.isAction()
                ).length >= 3,
            sourceZoneFilter: ZoneName.Hand,
            targetController: RelativePlayer.Self,
            ongoingEffect: modifyCost({
                costAdjustType: CostAdjustType.Free,
                cardTypeFilter: this.printedType,
                match: (card, adjusterSource) => card === adjusterSource
            })
        });
        registrar.addWhenPlayedAbility({
            title: '[RAAAWR!] When you play this character, ready chosen character. They can\'t quest for the rest of this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.ready(),
            },
            ifYouDo: (ifYouDoContext) => {
                const readiedEvents = (ifYouDoContext.events ?? []).filter(
                    (e) => e.name === EventName.OnCardReadied && e.isResolvedOrReplacementResolved
                );
                const actuallyReadiedCards = readiedEvents.map((e) => e.card).filter(Boolean);
                return {
                    title: 'They can\'t quest for the rest of this turn.',
                    thenCondition: () => actuallyReadiedCards.length > 0,
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                        target: actuallyReadiedCards,
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.Quest,
                        }),
                    })),
                };
            },
        });
    }
}
