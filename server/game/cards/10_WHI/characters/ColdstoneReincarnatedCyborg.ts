import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ColdstoneReincarnatedCyborg extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '51_WHI',
            internalName: 'coldstone_reincarnated cyborg',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[THE CANTRIPS HAVE BEEN SPOKEN] When you play this character, if you have 2 or more Gargoyle character cards in your discard, gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) =>
                    context.source.owner.discardZone.getCards({ type: CardType.Character, subtype: Subtype.Gargoyle }).length >= 2,
                onTrue: AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: 2,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
