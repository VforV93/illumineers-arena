import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: COUNT OFF! While there are 5 or more characters with damage in play, this character gets +3.
export default class QueenOfHeartsHaughtyMonarch extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '105_JAF',
            internalName: 'queen of hearts_haughty monarch',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[COUNT OFF!] While there are 5 or more characters with damage in play, this character gets +3 <LORE>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => {
                const allInPlay = [
                    ...context.player.getPlayCharacters(),
                    ...context.player.opponent.getPlayCharacters(),
                ];
                return allInPlay.filter((c) => c.damage > 0).length >= 5;
            },
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 3,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
