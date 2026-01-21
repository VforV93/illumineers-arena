import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType, ZoneName } from '../../../core/Constants';
import * as EnumHelpers from '../../../core/utils/EnumHelpers';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MaleficentsStaff extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '65_AZS',
            internalName: 'maleficent\'s staff'
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[BACK, FOOLS!] Whenever one of your opponents\' characters, items, or locations is returned to their hand from play, gain 1 lore.',
            when: {
                onCardMoved: (event, context) =>
                    event.destination === ZoneName.Hand &&
                    EnumHelpers.isPlay(event.card.zoneName) &&
                    (event.card.isCharacter() || event.card.isItem() || event.card.isLocation()) &&
                    event.card.owner === context.source.controller.opponent
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other })
        });
    }
}
