import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class SuddenScare extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '164_WHI',
            internalName: 'sudden scare',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Put chosen opposing character into their player\'s inkwell facedown. That player puts the top card of their deck into their inkwell facedown.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'That player puts the top card of their deck into their inkwell facedown.',
                immediateEffect: AbilityHelper.immediateEffects.inkCard(() => ({
                    target: ifYouDoContext.target.owner.getTopCardOfDeck()
                }))
            })
        });
    }
}
