import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JimHawkinsRiggingSpecialist extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '183_AZS',
            internalName: 'jim hawkins_rigging specialist',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BATTLE STATIONS] When you play this character, you may deal 1 damage to chosen character or location.',
            targetResolver: {
                canChooseNoCards: true,
                zoneFilter: WildcardZoneName.AnyAttackable,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });
    }
}
