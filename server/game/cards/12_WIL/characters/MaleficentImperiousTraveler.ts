import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MaleficentImperiousTraveler extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;
    protected override getImplementationId () {
        return { id: '55_WIL', internalName: 'maleficent_imperious traveler' };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Heed My Words] Whenever this character quests, if you played another character this turn, you may exert chosen opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.cardsPlayedThisPhaseWatcher.getCardsPlayed((entry) => entry.playedBy === context.source.owner && entry.card.isCharacter() && entry.card !== context.source).length > 0,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true, controller: RelativePlayer.Opponent,
                    cardTypeFilter: CardType.Character, zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.exert(),
                }),
            })),
        });
    }
}
