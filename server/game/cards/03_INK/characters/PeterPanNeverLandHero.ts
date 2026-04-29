import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Rush (This character can challenge the turn they're played.) OVER HERE, TINK While you have a character named Tinker Bell in play, this character gets +2.
// flavor_text: With Peter, plans often meant diving headlong into danger.

export default class PeterPanNeverLandHero extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '119_INK',
            internalName: 'peter pan_never land hero',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[OVER HERE, TINK] While you have a character named Tinker Bell in play, this character gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.hasCardInPlayWithTitle('Tinker Bell', CardType.Character),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
