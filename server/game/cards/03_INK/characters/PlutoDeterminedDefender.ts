import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PlutoDeterminedDefender extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '17_INK',
            internalName: 'pluto_determined defender'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[GUARD DOG] At the start of your turn, remove up to 3 damage from this character.',
            when: {
                onSetPhase: (event, context) => context.game.actionPhaseActivePlayer === context.source.controller
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                cardCondition: (card, context) => card.isCharacter() && card.damage > 0 && card.uuid === context.source.uuid,
                amountToDistribute: 3,
                controller: WildcardRelativePlayer.Any,
                canChooseNoTargets: true,
                cardTypeFilter: CardType.Character,
                maxTargets: 1,
            })
        });
    }
}
