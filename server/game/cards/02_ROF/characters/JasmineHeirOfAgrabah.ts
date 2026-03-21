import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'M A FAST LEARNER When you play this character, remove up to 1 damage from chosen character of yours.
export default class JasmineHeirOfAgrabah extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '151_ROF',
            internalName: 'jasmine_heir of agrabah',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I\'M A FAST LEARNER] When you play this character, remove up to 1 damage from chosen character of yours.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 1,
                canDistributeLess: true,
                canChooseNoTargets: true,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                maxTargets: 1,
                isRemoving: true,
            }),
        });
    }
}
