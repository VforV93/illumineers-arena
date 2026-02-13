import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, EventName, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class EmeraldCoil extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '120_ARI',
            internalName: 'emerald coil',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[SHIMMERING WINGS] During your turn, whenever a card is put into your inkwell, chosen character gains Evasive until the start of your next turn.',
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.source.owner &&
                    context.game.actionPhaseActivePlayer === context.source.owner
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
                }))
            }
        });
    }
}
