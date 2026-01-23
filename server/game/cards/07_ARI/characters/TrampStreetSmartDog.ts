import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TrampStreetSmartDog extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '10_ARI',
            internalName: 'tramp_street-smart dog'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[NOW IT\'S A PARTY] For each character you have in play, you pay 1 <INK_COST> less to play this character.',
            amount: (_card, player) => player.getPlayCharacters().length,
        });

        registrar.addWhenPlayedAbility({
            title: '[HOW\'S PICKINGS?] When you play this character, you may draw a card for each other character you have in play, then choose and discard that many cards.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.draw({
                    amount: context.player.getPlayCharacters().length - 1  // -1 because for each OTHER character
                }),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand({
                    target: context.player,
                    amount: context.player.getPlayCharacters().length - 1  // -1 because for each OTHER character
                })
            ])
        });
    }
}
