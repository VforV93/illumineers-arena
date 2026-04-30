import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SHADY DEAL When you play this character, choose and discard a card or banish this character.
// flavor_text: With love, there's always a catch.

export default class MegaraCaptivatingCynic extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '79_URS',
            internalName: 'megara_captivating cynic',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SHADY DEAL] When you play this character, choose and discard a card or banish this character.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: (context) => ({
                    ['Discard a card']: AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({
                        target: ctx.player,
                        amount: 1,
                    })),
                    ['Banish this character']: AbilityHelper.immediateEffects.defeat((ctx) => ({
                        target: ctx.source,
                    })),
                }),
            }),
        });
    }
}
