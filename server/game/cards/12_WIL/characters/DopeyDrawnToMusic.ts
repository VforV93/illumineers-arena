import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Tongue-Tied\ This character can't {E} to sing songs. \Distant Melody\ Once during your turn, whenever you play a song, this character gets +1 {L} this turn.

export default class DopeyDrawnToMusic extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '38_WIL',
            internalName: 'dopey_drawn to music',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Tongue-Tied] This character can\'t <EXERT> to sing songs.',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Sing }),
        });

        registrar.addTriggeredAbility({
            title: '[Distant Melody] Once during your turn, whenever you play a song, this character gets +1 <LORE> this turn.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isSong() &&
                    event.player === context.source.owner &&
                    context.source.owner === context.game.actionPhaseActivePlayer,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
            }),
        });
    }
}
