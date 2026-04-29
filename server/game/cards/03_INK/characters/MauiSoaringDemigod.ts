import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Reckless (This character can't quest and must challenge each turn if able.) IN MA BELLY Whenever a character of yours named HeiHei quests, this character gets +1 <LORE> and loses Reckless this turn.
// flavor_text: You got any more of those chickens hanging around?

export default class MauiSoaringDemigod extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '113_INK',
            internalName: 'maui_soaring demigod',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[IN MA BELLY] Whenever a character of yours named HeiHei quests, this character gets +1 <LORE> and loses Reckless this turn.',
            when: {
                onQuest: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.hasName('HeiHei'),
            },
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
                })),
                AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.loseKeyword(KeywordName.Reckless),
                })),
            ]),
        });
    }
}
