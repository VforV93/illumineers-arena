import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import * as Helpers from '../../../core/utils/Helpers';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THIS IS A VERY BIG DAY Whenever this character is challenged, the challenging player may choose and discard a card. If they don't, you gain 2 lore.
export default class FlynnRiderBreakingAndEntering extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '102_JAF',
            internalName: 'flynn rider_breaking and entering',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THIS IS A VERY BIG DAY] Whenever this character is challenged, the challenging player may choose and discard a card. If they don\'t, you gain 2 lore.',
            when: {
                onAttackDeclared: (event, context) => event.attack.targets.includes(context.source),
            },
            targetResolver: {
                mode: TargetMode.Exactly,
                numCards: 1,
                canChooseNoCards: true,
                controller: RelativePlayer.Opponent,
                choosingPlayer: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Hand,
                immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => Helpers.asArray(context.target).length > 0,
                    onTrue: AbilityHelper.immediateEffects.discardSpecificCard(),
                    onFalse: AbilityHelper.immediateEffects.noAction(),
                })),
            },
            then: (thenContext) => ({
                title: 'If they didn\'t discard, you gain 2 lore.',
                thenCondition: () => Helpers.asArray(thenContext.target).length === 0,
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
            }),
        });
    }
}
