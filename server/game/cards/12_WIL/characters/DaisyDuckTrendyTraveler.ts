import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Break Is Over\ Whenever this character quests, if you played a character this turn, you may ready another chosen character. If you do, they can't quest for the rest of this turn.
// flavor_text: “Time to go. I don't want to miss that sunset!”

export default class DaisyDuckTrendyTraveler extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '115_WIL',
            internalName: 'daisy duck_trendy traveler',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Break Is Over] Whenever this character quests, if you played a character this turn, you may ready another chosen character. If you do, they can\'t quest for the rest of this turn.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.cardsPlayedThisPhaseWatcher.getCardsPlayed(
                    (entry) => entry.playedBy === context.source.owner && entry.card.isCharacter()
                ).length > 0,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: RelativePlayer.Self,
                    cardCondition: (card, context) => card !== context.source,
                    immediateEffect: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.ready(),
                        AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                        }),
                    ]),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
