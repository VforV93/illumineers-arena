import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, WildcardZoneName, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class SoBeIt extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '94_WHI',
            internalName: 'so be it!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each of your characters gets +1 <STRENGTH> this turn. You may banish chosen item.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                    target: context.player.getPlayCharacters({ arena: ZoneName.Character }),
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 1,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    })
                })),
                AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Item,
                    zoneFilter: WildcardZoneName.AnyPlay,
                    controller: RelativePlayer.Opponent,
                    immediateEffect: AbilityHelper.immediateEffects.defeat()
                })
            ])
        });
    }
}
