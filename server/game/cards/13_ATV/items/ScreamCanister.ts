import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Erratic Screams\ {E}, 2 {I} — Exert all cards in your inkwell. Exert chosen opposing character with 2 {S} or less.
// flavor_text: "'Those screams are unstable, Randall.' Pffft. Maybe for <you>, you big hairball."

export default class ScreamCanister extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '139_ATV',
            internalName: 'scream canister',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Erratic Screams] <EXERT>, 2 <INK_COST> — Exert all cards in your inkwell. Exert chosen opposing character with 2 <STRENGTH> or less.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(2)],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.exert({ target: context.player.inkwell }),
                AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card) => card.isCharacter() && card.getStrength() <= 2,
                    immediateEffect: AbilityHelper.immediateEffects.exert(),
                }),
            ]),
        });
    }
}
