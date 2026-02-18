import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I GUESS YOU EARNED THIS Whenever this character quests, you may remove up to 2 damage from chosen character.
export default class GeneNicelandResident extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '13_JAF',
            internalName: 'gene_niceland resident',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[I GUESS YOU EARNED THIS] Whenever this character quests, you may remove up to 2 damage from chosen character.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong(() => ({
                cardCondition: (card) => card.isCharacter() && (card.damage ?? 0) > 0,
                amountToDistribute: 2,
                maxPerTarget: 2,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                isRemoving: true,
            })),
        });
    }
}
