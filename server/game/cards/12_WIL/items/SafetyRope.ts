import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Grab Hold!\ When you play this item, you may put a character card from your discard on the top of your deck. \Pack It Up\ At the end of your turn, you may banish this item to draw a card.

export default class SafetyRope extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '33_WIL',
            internalName: 'safety rope',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Grab Hold!] When you play this item, you may put a character card from your discard on the top of your deck.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
            },
        });

        registrar.addTriggeredAbility({
            title: '[Pack It Up] At the end of your turn, you may banish this item to draw a card.',
            optional: true,
            cost: [AbilityHelper.costs.defeatSelf()],
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
