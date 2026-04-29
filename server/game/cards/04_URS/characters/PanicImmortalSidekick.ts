import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: REPORTING FOR DUTY While this character is exerted, if you have a character named Pain in play, your Villain characters can't be challenged.
// flavor_text: We absolutely took care of that thing, boss. No problems, just great.

export default class PanicImmortalSidekick extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '82_URS',
            internalName: 'panic_immortal sidekick',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[REPORTING FOR DUTY] While this character is exerted, if you have a character named Pain in play, your Villain characters can\'t be challenged.',
            condition: (context) =>
                context.source.exerted &&
                context.source.controller.hasCardInPlayWithTitle('Pain', CardType.Character),
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Villain),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeAttacked }),
        });
    }
}
