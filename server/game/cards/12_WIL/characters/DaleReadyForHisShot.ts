import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Spike Suit\ During challenges, your characters deal damage with their {W} instead of their {S}.
// flavor_text: “He's bonkus in the conkus, you know.” —Monterey Jack

export default class DaleReadyForHisShot extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '22_WIL',
            internalName: 'dale_ready for his shot',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Spike Suit] During challenges, your characters deal damage with their {W} instead of their {S}.',
            matchTarget: (card, ctx) =>
                card.isCharacter() && card.controller === ctx.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.useWillpowerForChallengeDamage(),
        });
    }
}
