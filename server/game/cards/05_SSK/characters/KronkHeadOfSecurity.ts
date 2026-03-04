// rules_text: Shift 5 ARE YOU ON THE LIST? During your turn, whenever this character banishes another character in a challenge, you may play a character with cost 5 or less for free.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KronkHeadOfSecurity extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '185_SSK',
            internalName: 'kronk_head of security',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ARE YOU ON THE LIST?] During your turn, whenever this character banishes another character in a challenge, you may play a character with cost 5 or less for free.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source &&
                    event.defeatSource.attack.targets[0]?.isCharacter()
            },
            targetResolver: {
                canChooseNoCards: true,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                cardCondition: (card) => card.hasCost() && card.cost <= 5,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Character,
                    adjustCost: { costAdjustType: CostAdjustType.Free }
                })
            }
        });
    }
}
