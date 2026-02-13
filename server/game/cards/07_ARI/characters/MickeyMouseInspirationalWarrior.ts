import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';


export default class MickeyMouseInspirationalWarrior extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '200_ARI',
            internalName: 'mickey mouse_inspirational warrior',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[STIRRING SPIRIT] During your turn, whenever this character banishes another character in a challenge, you may play a character for free.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer && event.isDefeatedByAttacker && DefeatCardSystem.defeatSourceCard(event) === context.source && event.defeatSource.attack.targets[0]?.isCharacter()
            },
            targetResolver: {
                canChooseNoCards: true,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Character,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                })
            }
        });
    }
}
