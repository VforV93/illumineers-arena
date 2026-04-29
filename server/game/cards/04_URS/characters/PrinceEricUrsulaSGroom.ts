import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 (You may pay 4 to play this on top of one of your characters named Prince Eric.) UNDER VANESSA'S SPELL While you have a character named Ursula in play, this character gains Bodyguard and gets +2.

export default class PrinceEricUrsulaSGroom extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '22_URS',
            internalName: 'prince eric_ursula\'s groom',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[UNDER VANESSA\'S SPELL] While you have a character named Ursula in play, this character gains Bodyguard.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.source.controller.hasCardInPlayWithTitle('Ursula', CardType.Character),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Bodyguard),
        });

        registrar.addConstantAbility({
            title: '[UNDER VANESSA\'S SPELL] While you have a character named Ursula in play, this character gets +2.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.source.controller.hasCardInPlayWithTitle('Ursula', CardType.Character),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
