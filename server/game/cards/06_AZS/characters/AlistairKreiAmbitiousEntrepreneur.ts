import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AlistairKreiAmbitiousEntrepreneur extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '87_AZS',
            internalName: 'alistair krei_ambitious entrepreneur',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[AN EYE FOR TECH] When you play this character, if an opponent has an item in play, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.getPlayItems().length > 0,
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
