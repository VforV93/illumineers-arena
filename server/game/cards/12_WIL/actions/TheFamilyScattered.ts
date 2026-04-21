import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen opponent chooses 3 of their characters and returns one of those cards to their hand, puts one on the bottom of their deck, and puts one on the top of their deck.

export default class TheFamilyScattered extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '97_WIL',
            internalName: 'the family scattered',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen opponent chooses 3 of their characters and returns one to their hand, puts one on the bottom of their deck, and puts one on the top of their deck.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.selectCard({
                    activePromptTitle: 'Choose a character to return to your hand.',
                    choosingPlayer: RelativePlayer.Opponent,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                }),
                AbilityHelper.immediateEffects.selectCard({
                    activePromptTitle: 'Choose a character to put on the bottom of your deck.',
                    choosingPlayer: RelativePlayer.Opponent,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
                }),
                AbilityHelper.immediateEffects.selectCard({
                    activePromptTitle: 'Choose a character to put on the top of your deck.',
                    choosingPlayer: RelativePlayer.Opponent,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                }),
            ]),
        });
    }
}
