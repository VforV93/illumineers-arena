import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Spike Suit\ During challenges, your characters deal damage with their <WILLPOWER> instead of their <STRENGTH>.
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
            title: '[Spike Suit] During challenges, your characters deal damage with their <WILLPOWER> instead of their <STRENGTH>.',
            matchTarget: (card, ctx) =>
                card.isCharacter() && card.owner === ctx.source.owner,
            ongoingEffect: AbilityHelper.ongoingEffects.useWillpowerForChallengeDamage(),
        });
    }
}
