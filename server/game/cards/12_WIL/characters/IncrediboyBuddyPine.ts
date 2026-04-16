import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Nerding Out\ When you play this character, if a Hero character is in play, gain 1 lore. \Spoiler Alert\ This character also counts as being named Syndrome for <Shift>.
// Note: [Spoiler Alert] is handled data-side via also_known_as_for_shift: ["Syndrome"] in the card JSON — no code required.
// flavor_text: "Not every superhero has powers, you know."

export default class IncrediboyBuddyPine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '177_WIL',
            internalName: 'incrediboy_buddy pine',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Nerding Out] When you play this character, if a Hero character is in play, gain 1 <LORE>.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters({ condition: (c) => c.hasSomeSubtype(Subtype.Hero) }).length > 0 ||
                  context.player.opponent.getPlayCharacters({ condition: (c) => c.hasSomeSubtype(Subtype.Hero) }).length > 0,
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
