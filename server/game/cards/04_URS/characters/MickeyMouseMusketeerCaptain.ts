import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Mickey Mouse.) Bodyguard, Support MUSKETEERS UNITED When you play this character, if you used Shift to play him, you may draw a card for each character with Bodyguard you have in play.

export default class MickeyMouseMusketeerCaptain extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '16_URS',
            internalName: 'mickey mouse_musketeer captain',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MUSKETEERS UNITED] If you used Shift to play him, you may draw a card for each character with Bodyguard you have in play.',
            optional: true,
            when: {
                onShiftDeclared: (event, context) =>
                    event.context.player === context.source.owner &&
                    event.shiftingCharacter === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({
                amount: context.player.getPlayCharacters({
                    condition: (c) => c.hasSomeKeyword(KeywordName.Bodyguard),
                }).length,
            })),
        });
    }
}
