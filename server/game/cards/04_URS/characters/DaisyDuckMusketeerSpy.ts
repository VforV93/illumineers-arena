import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: INFILTRATION When you play this character, each opponent chooses and discards a card.
// flavor_text: She has a talent for thwarting hidden schemes.

export default class DaisyDuckMusketeerSpy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '7_URS',
            internalName: 'daisy duck_musketeer spy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[INFILTRATION] When you play this character, each opponent chooses and discards a card.',
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1
            }))
        });
    }
}
