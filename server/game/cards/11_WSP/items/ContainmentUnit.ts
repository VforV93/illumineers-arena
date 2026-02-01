import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { AbilityRestriction, CardType, Duration, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class ContainmentUnit extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '203_WSP',
            internalName: 'containment unit',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GOT YOU NOW] When you play this item, choose a character. They can\'t challenge or quest while this item is in play.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffect((context) => ({
                    target: context.target,
                    duration: Duration.WhileSourceInPlay,
                    effect: [
                        AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                        AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack })
                    ]
                }))
            }
        });

        registrar.addTriggeredAbility({
            title: '[POWER SUPPLY] At the start of your turn, choose and discard a card or banish this item.',
            when: {
                onSetPhase: (event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects((context) => ({
                amountOfChoices: 1,
                choices: () => ({
                    ['Choose and discard a card']: AbilityHelper.immediateEffects.discardCardsFromOwnHand({
                        amount: 1,
                        target: context.player
                    }),
                    ['Banish this item']: AbilityHelper.immediateEffects.defeat()
                })
            }))
        });
    }
}
