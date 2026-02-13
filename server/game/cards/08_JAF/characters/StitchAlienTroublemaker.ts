import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class StitchAlienTroublemaker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '200_JAF',
            internalName: 'stitch_alien troublemaker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I WIN!] During your turn, whenever this character banishes another character in a challenge, you may draw a card and gain 1 lore.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source &&
                    event.defeatSource.attack.targets[0]?.isCharacter()
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw((context) => ({ target: context.player, amount: 1 })),
                AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other })
            ])
        });
    }
}
