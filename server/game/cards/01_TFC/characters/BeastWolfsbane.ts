import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Rush (This character can challenge the turn they're played.) ROAR When you play this character, exert all opposing damaged characters.
// flavor_text: I'll take on all of you if I have to!

export default class BeastWolfsbane extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '70_TFC',
            internalName: 'beast_wolfsbane',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ROAR] When you play this character, exert all opposing damaged characters.',
            immediateEffect: AbilityHelper.immediateEffects.exert((context) => ({
                target: context.player.opponent.getPlayCharacters({
                    condition: (card) => card.canBeDamaged() && card.damage > 0,
                }),
            })),
        });
    }
}
