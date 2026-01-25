import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { AbilityRestriction, CardType, ZoneName } from '../../../core/Constants';

export default class PotOfHoney extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '67_WSP',
            internalName: 'pot of honey',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[I\'M STUCK!] Banish this item — Chosen exerted character can\'t ready at the start of their next turn.',
            cost: [AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn({
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                    })
                })
            }
        });
    }
}