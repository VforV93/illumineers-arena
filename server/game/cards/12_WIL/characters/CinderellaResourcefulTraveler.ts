import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CinderellaResourcefulTraveler extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;
    protected override getImplementationId () {
        return { id: '155_WIL', internalName: 'cinderella_resourceful traveler' };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[This and That] Whenever this character quests, if you played another character this turn, you may put the top card of your deck into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.cardsPlayedThisPhaseWatcher.getCardsPlayed((entry) => entry.playedBy === context.source.owner && entry.card.isCharacter() && entry.card !== context.source).length > 0,
                onTrue: AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.player.getTopCardOfDeck() })),
            })),
        });
    }
}
