import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Margin Notes\ When you play this item, you may look at the top card of your deck. Put it on either the top of your deck or into your discard. \Key to the Puzzle\ 1 {I}, Banish this item — Return another item card from your discard to your hand.

export default class ShepherdSJournal extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '169_WIL',
            internalName: 'shepherd\'s journal',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Margin Notes] When you play this item, you may look at the top card of your deck. Put it on either the top of your deck or into your discard.',
            immediateEffect: AbilityHelper.immediateEffects.optional({
                title: 'Look at the top card of your deck?',
                playerChoosingOptional: RelativePlayer.Self,
                innerSystem: AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                    const topCard = context.player.getTopCardOfDeck();
                    return {
                        target: topCard,
                        perCardButtons: [
                            {
                                text: 'Put on top',
                                arg: 'top',
                                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                            },
                            {
                                text: 'Put in discard',
                                arg: 'discard',
                                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                            },
                        ],
                    };
                }),
            }),
        });

        registrar.addActionAbility({
            title: '[Key to the Puzzle] 1 <INK_COST>, Banish this item — Return another item card from your discard to your hand.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1), AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            }),
        });
    }
}
