import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HadesStrongArm extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '125_AZS',
            internalName: 'hades_strong arm',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[WHAT ARE YOU GONNA DO?] <EXERT>, 3 <INK_COST>, Banish one of your characters — Banish chosen character.',
            cannotTargetFirst: true,
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(3),
                AbilityHelper.costs.defeat({ zoneFilter: ZoneName.Character, controller: RelativePlayer.Self, cardCondition: (card, context) => card.uuid !== context.source.uuid }),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
