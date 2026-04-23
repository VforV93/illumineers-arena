import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Pleasant Dreams\ When this character is banished, if you have a Seven Dwarfs or Princess character in play, you may draw a card.
// flavor_text: A warm breeze, fragrant smells, and a gently swinging vine . . . Who <wouldn't> fall asleep?

export default class SleepyDeepSleeper extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '44_WIL',
            internalName: 'sleepy_deep sleeper',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[Pleasant Dreams] When this character is banished, if you have a Seven Dwarfs or Princess character in play, you may draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.getPlayCharacters().some(
                        (c) => c.hasSomeSubtype(Subtype.Seven_Dwarfs) || c.hasSomeSubtype(Subtype.Princess)
                    ),
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Draw a card?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
