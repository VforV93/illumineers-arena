import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THAT'S NO BLIZZARD Whenever you play a character named Anna, ready this character. This character can't quest for the rest of this turn.
// flavor_text: My sister has always been there for me. I need to be there for her.

export default class ElsaIceSurfer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '109_TFC',
            internalName: 'elsa_ice surfer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THAT\'S NO BLIZZARD] Whenever you play a character named Anna, ready this character. This character can\'t quest for the rest of this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.hasName('Anna') &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
                AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                })),
            ]),
        });
    }
}
