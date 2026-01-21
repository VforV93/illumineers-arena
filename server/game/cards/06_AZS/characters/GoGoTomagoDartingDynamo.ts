import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GoGoTomagoDartingDynamo extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '73_AZS',
            internalName: 'go go tomago_darting dynamo'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[STOP WHINING, WOMAN UP] When you play this character, you may pay 2 to gain lore equal to the damage on chosen opposing character.',
            optional: true,
            cost: AbilityHelper.costs.abilityActivationResourceCost(2),
            targetResolver: { cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }) },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Gain lore equal to the damage on chosen opposing character.',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: ifYouDoContext.target.damage })
            })
        });
    }
}
