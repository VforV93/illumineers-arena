import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KangaPeacefulGatherer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '138_WSP',
            internalName: 'kanga_peaceful gatherer'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[EXTRA HELP] While there\'s a card under this character, she gets +1<LORE>.',
            matchTarget: (card, context) => card === context.source && card.isCharacter() && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 1,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
