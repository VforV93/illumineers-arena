import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Business Arrangement\ When you play this character, if you have a Super or Hero character in play, you may draw a card.
// flavor_text: “The Supers aren't gone, Mr. Incredible. You're still here. You can still do great things.”

export default class MirageSuperRecruiter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '53_WIL',
            internalName: 'mirage_super recruiter',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Business Arrangement] When you play this character, if you have a Super or Hero character in play, you may draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters({
                    condition: (c) => c.hasSomeSubtype(Subtype.Super) || c.hasSomeSubtype(Subtype.Hero),
                }).length > 0,
                onTrue: AbilityHelper.immediateEffects.optional({ title: 'Draw a card?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }) }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
