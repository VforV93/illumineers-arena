import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ArielCuriousTraveler extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;
    protected override getImplementationId () {
        return { id: '18_WIL', internalName: 'ariel_curious traveler' };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Familiar Ground] Whenever this character quests, if you played another character this turn, chosen opposing character can\'t challenge and must quest during their next turn if able.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.cardsPlayedThisPhaseWatcher.getCardsPlayed((entry) => entry.playedBy === context.source.owner && entry.card.isCharacter() && entry.card !== context.source).length > 0,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    controller: RelativePlayer.Opponent, cardTypeFilter: CardType.Character, zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect({
                        title: 'Can\'t challenge and must quest during their next turn.',
                        when: { onBeginRound: (_event, effectContext) => effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].owner },
                        immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            effect: [AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }), AbilityHelper.ongoingEffects.mustQuest()],
                        }),
                    }),
                }),
            })),
        });
    }
}
