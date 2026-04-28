import AbilityHelper from '../../../AbilityHelper';
import { PlayItemAction } from '../../../actions/PlayItemAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName, WildcardZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class HiddenTrap extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '170_WSP',
            internalName: 'hidden trap'
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayItemAction(this.game, this, {
            ...properties,
            entersExerted: true
        });
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        this.addPrintedTextAbility({ name: '[ALMOST READY]', text: 'This item enters play exerted.' });
        registrar.addActionAbility({
            title: '[SNAP!] Banish this item — Choose one:',
            cost: [AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects((context) => ({
                amountOfChoices: 1,
                choices: () => ({
                    ['Banish chosen item']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Item,
                        zoneFilter: WildcardZoneName.AnyPlay,
                        immediateEffect: AbilityHelper.immediateEffects.defeat()
                    }),
                    ['Chosen opposing character gets -2 <STRENGTH> this turn']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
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
                    })
                })
            }))
        });
    }
}
