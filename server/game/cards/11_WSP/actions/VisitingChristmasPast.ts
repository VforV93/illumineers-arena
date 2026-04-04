import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, RelativePlayer, WildcardZoneName } from '../../../core/Constants';

export default class VisitingChristmasPast extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '162_WSP',
            internalName: 'visiting christmas past'
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Put any number of cards from under your characters and locations into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.distributeInkAmong((context) => {
                const player = context.player;
                const cardsWithUnder = [...player.getPlayCharacters(), ...player.getPlayLocations()]
                    .filter((card) => card.hasCardUnder());
                const totalCardsUnder = cardsWithUnder.reduce((sum, card) => sum + card.numberOfCardsUnder(), 0);

                return {
                    amountToDistribute: totalCardsUnder,
                    player: RelativePlayer.Self,
                    controller: RelativePlayer.Self,
                    cardTypeFilter: [CardType.Character, CardType.Location],
                    zoneFilter: WildcardZoneName.AnyPlay,
                    cardCondition: (card) => (card.isCharacter() || card.isLocation()) && card.hasCardUnder(),
                    canChooseNoTargets: true,
                    canDistributeLess: true,
                    activePromptTitle: 'Choose how many cards to ink from each card'
                };
            })
        });
    }
}
