import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Support (Whenever this character quests, you may add their strength to another chosen character's strength this turn.) SAVING THE MIRACLE Whenever this character quests, your other Madrigal characters get +1 this turn.

export default class MirabelMadrigalGiftOfTheFamily extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '18_URS',
            internalName: 'mirabel madrigal_gift of the family',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[SAVING THE MIRACLE] Whenever this character quests, your other Madrigal characters get +1 <STRENGTH> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.controller.getPlayCharacters({
                    condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Madrigal),
                }),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
