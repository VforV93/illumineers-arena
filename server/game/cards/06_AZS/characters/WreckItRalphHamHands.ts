import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WreckItRalphHamHands extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '190_AZS',
            internalName: 'wreck-it ralph_ham hands',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[I WRECK THINGS] Whenever this character quests, you may banish chosen item or location to gain 2 lore.',
            targetResolver: {
                canChooseNoCards: true,
                zoneFilter: [ZoneName.Item, ZoneName.Location],
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
            ifYouDo: () => ({
                title: 'Gain 2 lore.',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
            }),
        });
    }
}
