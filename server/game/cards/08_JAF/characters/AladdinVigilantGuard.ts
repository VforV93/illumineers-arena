import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SAFE PASSAGE Whenever one of your Ally characters quests, you may remove up to 2 damage from this character.
export default class AladdinVigilantGuard extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '170_JAF',
            internalName: 'aladdin_vigilant guard',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SAFE PASSAGE] Whenever one of your Ally characters quests, you may remove up to 2 damage from this character.',
            when: {
                onQuest: (event, context) =>
                    event.card.owner === context.source.owner &&
                    event.card.hasSomeSubtype(Subtype.Ally),
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => ({
                cardCondition: (card) => card.uuid === context.source.uuid,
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
