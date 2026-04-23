import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Share Knowledge\ When you play this character, if you have another Seven Dwarfs character or a Princess character in play, draw a card.
// flavor_text: "Oh boy! Now this is a change grant . . . uh, a ranged pant . . . a strange plant!"

export default class DocTakingNotes extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '40_WIL',
            internalName: 'doc_taking notes',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Share Knowledge] When you play this character, if you have another Seven Dwarfs character or a Princess character in play, draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => {
                    const chars = context.player.getPlayCharacters();
                    return (
                        chars.some((c) => c !== context.source && c.hasSomeSubtype(Subtype.Seven_Dwarfs)) ||
                        chars.some((c) => c.hasSomeSubtype(Subtype.Princess))
                    );
                },
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
