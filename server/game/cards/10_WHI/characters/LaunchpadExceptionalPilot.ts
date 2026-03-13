import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: OFF THE MAP When you play this character, you may banish chosen location.

export default class LaunchpadExceptionalPilot extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '83_WHI',
            internalName: 'launchpad_exceptional pilot',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[OFF THE MAP] When you play this character, you may banish chosen location.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Location,
                zoneFilter: ZoneName.Location,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
