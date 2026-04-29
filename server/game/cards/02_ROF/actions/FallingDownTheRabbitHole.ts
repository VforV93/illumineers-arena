import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each player chooses one of their characters and puts them into their inkwell facedown and exerted.
// flavor_text: Down, down, down she went, floating in a swirl of ink. How curious!

export default class FallingDownTheRabbitHole extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '162_ROF',
            internalName: 'falling down the rabbit hole',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each player chooses one of their characters and puts them into their inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.selectCard({
                    controller: RelativePlayer.Self,
                    choosingPlayer: RelativePlayer.Self,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.inkCard(),
                }),
                AbilityHelper.immediateEffects.selectCard({
                    controller: RelativePlayer.Opponent,
                    choosingPlayer: RelativePlayer.Opponent,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.inkCard(),
                }),
            ]),
        });
    }
}
