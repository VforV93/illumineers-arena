import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: EN GAWRSH! Whenever you play a character with Bodyguard, ready this character. He can't quest for the rest of this turn.
// flavor_text: Count me in!

export default class GoofyMusketeerSwordsman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '12_URS',
            internalName: 'goofy_musketeer swordsman',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[EN GAWRSH!] Whenever you play a character with Bodyguard, ready this character. He can\'t quest for the rest of this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.hasSomeKeyword(KeywordName.Bodyguard),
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
