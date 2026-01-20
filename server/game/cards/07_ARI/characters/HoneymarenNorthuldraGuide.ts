import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HoneymarenNorthuldraGuide extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '48_ARI',
            internalName: 'honeymaren_northuldra guide'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TALE OF THE FIFTH SPIRIT] When you play this character, if an opponent has an exerted character in play, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    const opposingCharacters = context.player.opponent.getPlayCharacters();
                    return opposingCharacters.some((card) => card.exerted);
                },
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}