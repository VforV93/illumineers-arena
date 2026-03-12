import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, EventName, KeywordName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class FairyGodmothersWand extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '168_WHI',
            internalName: 'fairy godmother\'s wand',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[ONLY TILL MIDNIGHT] During your turn, whenever you put a card into your inkwell, chosen Princess character of yours gains Ward until the start of your next turn.',
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.source.owner &&
                    context.game.actionPhaseActivePlayer === context.source.owner
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Princess),
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward })
                }))
            }
        });
    }
}
