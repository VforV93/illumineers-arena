import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';


// rules_text: \Beware of Dog\ Whenever this character quests, if you played another character this turn, chosen opposing character gets -1 {S} until the start of your next turn.
// flavor_text: "What'd you hear, boy?" —Mickey

export default class PlutoVigilantTraveler extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '25_WIL',
            internalName: 'pluto_vigilant traveler',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Beware of Dog] Whenever this character quests, if you played another character this turn, chosen opposing character gets -1 <STRENGTH> until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.cardsPlayedThisPhaseWatcher.getCardsPlayed(
                    (entry) => entry.playedBy === context.source.owner && entry.card.isCharacter() && entry.card !== context.source
                ).length > 0,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: RelativePlayer.Opponent,
                    immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                        target: ctx.target,
                        targetPlayer: ctx.player,
                        effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                    })),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
