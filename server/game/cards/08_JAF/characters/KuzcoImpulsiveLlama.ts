import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KuzcoImpulsiveLlama extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '67_JAF',
            internalName: 'kuzco_impulsive llama'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WHAT DOES THIS DO?] When you play this character, each opponent chooses one of their characters and puts that card on the bottom of their deck. Then, each opponent may draw a card.',
            targetResolver: {
                controller: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                choosingPlayer: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
            },
            then: (theContext) => ({
                title: 'Draw a card?',
                immediateEffect: AbilityHelper.immediateEffects.optional({
                    title: 'Draw a card?',
                    playerChoosingOptional: RelativePlayer.Opponent,
                    innerSystem: AbilityHelper.immediateEffects.draw({
                        target: theContext.player.opponent,
                        amount: 1
                    })
                })
            })
        });
    }
}
