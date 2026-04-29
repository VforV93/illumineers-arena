import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, GainLoreType, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WAIT A MINUTE Your characters with Reckless gain " — Gain 1 lore."
// flavor_text: This has gone far enough. I'm in charge here.

export default class CogsworthTalkingClock extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '143_ROF',
            internalName: 'cogsworth_talking clock',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[WAIT A MINUTE] Your characters with Reckless gain "<EXERT> — Gain 1 lore."',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeKeyword(KeywordName.Reckless),
            ongoingEffect: AbilityHelper.ongoingEffects.gainAbility({
                type: AbilityType.Effect,
                title: '[WAIT A MINUTE] <EXERT> — Gain 1 lore.',
                cost: AbilityHelper.costs.exhaustSelf(),
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 }),
            }),
        });
    }
}
