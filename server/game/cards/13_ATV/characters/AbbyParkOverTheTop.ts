import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Rock the Mic\ Once during your turn, whenever you play a song, you may ready this character. If you do, she can't quest or challenge for the rest of this turn.
// flavor_text: Putting the "POW" in "power ballad"!

export default class AbbyParkOverTheTop extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '14_ATV',
            internalName: 'abby park_over the top',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Rock the Mic] Once during your turn, whenever you play a song, you may ready this character. If you do, she can\'t quest or challenge for the rest of this turn.',
            optional: true,
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardPlayed: (event, context) =>
                    event.card.hasSomeSubtype(Subtype.Song) &&
                    event.player === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.ready({ target: context.source }),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                }),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                }),
            ]),
        });
    }
}
