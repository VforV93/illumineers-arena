import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: OLD BETSY Your characters named Nutsy get +1.
// flavor_text: Criminently, Trigger! Point that peashooter the other way. —Sheriff of Nottingham

export default class TriggerNotSoSharpShooter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '126_INK',
            internalName: 'trigger_not-so-sharp shooter',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[OLD BETSY] Your characters named Nutsy get +1 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Nutsy'),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
