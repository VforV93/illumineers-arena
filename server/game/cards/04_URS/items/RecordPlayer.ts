import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: LOOK AT THIS! Whenever you play a song, chosen character gets -2 until the start of your next turn. HIT PARADE Your characters named Stitch count as having +1 cost to sing songs.

export default class RecordPlayer extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '32_URS',
            internalName: 'record player',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[LOOK AT THIS!] Whenever you play a song, chosen character gets -2 until the start of your next turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isSong() && event.player === context.source.owner,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.source.owner,
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -2,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    }),
                })),
            },
        });

        // TODO: novel - no singer cost modifier effect available for HIT PARADE (+1 cost to sing for named characters)
    }
}
