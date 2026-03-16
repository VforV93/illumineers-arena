import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: Challenger +2 (While challenging, this character gets +2.) WISDOM OF HIS STORY During your turn, when this character is banished in a challenge, return this card to your hand and gain 1 lore.

export default class KenaiMagicalBear extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '70_ARI',
            internalName: 'kenai_magical bear',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[WISDOM OF HIS STORY] During your turn, when this character is banished in a challenge, return this card to your hand and gain 1 lore.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card === context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.returnToHand(),
                AbilityHelper.immediateEffects.gainLore({
                    loreAmount: 1,
                    type: GainLoreType.Other
                })
            ])
        });
    }
}
