import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: EERIE PAIR Your characters named Jetsam get +3.
// flavor_text: Ursula needs lore to complete her plan....

export default class FlotsamRiffraff extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '72_INK',
            internalName: 'flotsam_riffraff',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[EERIE PAIR] Your characters named Jetsam get +3 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Jetsam'),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 3,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
