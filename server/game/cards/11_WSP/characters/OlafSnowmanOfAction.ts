import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class OlafSnowmanOfAction extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '122_WSP',
            internalName: 'olaf_snowman of action'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[ABOUT TIME!] For each action card in your discard, you pay 1<INK_COST> less to play this character.',
            amount: (_card, player) => player.getDiscardCards({ type: CardType.Action }).length
        });

        registrar.addWhenPlayedAbility({
            title: '[CHAOTIC COLLISION] When you play this character, each opponent loses 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: -2,
                type: GainLoreType.Other,
                target: context.player.opponent
            }))
        });
    }
}
