import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU GOTTA STAY FOCUSED Your Hero characters gain Challenger +1. (They get +1 <STRENGTH> while challenging.)
//             SHAMELESS PROMOTER Whenever you play a Hero character, gain 1 lore.
export default class PhiloctetesNoNonsenseInstructor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '190_URS',
            internalName: 'philoctetes_no-nonsense instructor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[YOU GOTTA STAY FOCUSED] Your Hero characters gain Challenger +1.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Hero),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 1 }),
        });

        registrar.addTriggeredAbility({
            title: '[SHAMELESS PROMOTER] Whenever you play a Hero character, gain 1 lore.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card !== context.source &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Hero),
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other,
            }),
        });
    }
}
