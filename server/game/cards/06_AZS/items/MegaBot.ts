import AbilityHelper from '../../../AbilityHelper';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { PlayItemAction } from '../../../actions/PlayItemAction';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: HAPPY FACE This item enters play exerted. DESTROY! <EXERT>, Banish this item — Choose one: • Banish chosen item. • Banish chosen damaged character.
export default class MegaBot extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '98_AZS',
            internalName: 'megabot',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayItemAction(this.game, this, {
            ...properties,
            entersExerted: true,
        });
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        this.addPrintedTextAbility({ name: '[HAPPY FACE]', text: 'This item enters play exerted.' });
        registrar.addActionAbility({
            title: '[DESTROY!] <EXERT>, Banish this item — Choose one: • Banish chosen item. • Banish chosen damaged character.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Banish chosen item']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Item,
                        zoneFilter: ZoneName.Item,
                        controller: WildcardRelativePlayer.Any,
                        immediateEffect: AbilityHelper.immediateEffects.defeat(),
                    }),
                    ['Banish chosen damaged character']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        controller: WildcardRelativePlayer.Any,
                        cardCondition: (card) => card.isCharacter() && card.damage > 0,
                        immediateEffect: AbilityHelper.immediateEffects.defeat(),
                    }),
                }),
            }),
        });
    }
}
