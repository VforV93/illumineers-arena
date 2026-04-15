import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PocahontasSteadfastTraveler extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;
    protected override getImplementationId () {
        return { id: '171_WIL', internalName: 'pocahontas_steadfast traveler' };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Wandering Spirit] Whenever this character quests, if you played another character this turn, return a location card from your discard to your hand.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.cardsPlayedThisPhaseWatcher.getCardsPlayed((entry) => entry.playedBy === context.source.owner && entry.card.isCharacter() && entry.card !== context.source).length > 0,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    controller: RelativePlayer.Self, cardTypeFilter: CardType.Location, zoneFilter: ZoneName.Discard,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                }),
            })),
        });
    }
}
