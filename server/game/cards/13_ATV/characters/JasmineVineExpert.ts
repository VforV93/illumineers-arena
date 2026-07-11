import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Shared Resources\ When you play this character, each player draws a card.

export default class JasmineVineExpert extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '20_ATV',
            internalName: 'jasmine_vine expert',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Shared Resources] When you play this character, each player draws a card.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.draw({ amount: 1, target: context.player.opponent }),
            ]),
        });
    }
}
