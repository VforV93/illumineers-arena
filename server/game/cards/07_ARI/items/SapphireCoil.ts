import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class SapphireCoil extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '179_ARI',
            internalName: 'sapphire coil'
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[BRILLIANT SHINE] During your turn, whenever a card is put into your inkwell, you may give chosen character -2 <STRENGTH> this turn.',
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -2,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    })
                })
            }
        });
    }
}
