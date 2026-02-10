import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, DamageModificationType, DamagePreventionScope, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import AbilityHelper from '../../../AbilityHelper';

// rules_text: MY JURISDICTION During your turn, this character can't be dealt damage. DEPUTIZE Your other characters gain the Detective classification.

export default class ChiefBogoCallingTheShots extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '185_WHI',
            internalName: 'chief bogo_calling the shots',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[MY JURISDICTION] During your turn, this character can\'t be dealt damage.',
            condition: (context) => context.game.actionPhaseActivePlayer === context.source.owner,
            ongoingEffect: AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                title: '[MY JURISDICTION] During your turn, this character can\'t be dealt damage.',
                type: AbilityType.DamageModification,
                modificationType: DamageModificationType.PreventAll,
                damagePreventionScope: DamagePreventionScope.Dealt,
            })
        });

        registrar.addConstantAbility({
            title: '[DEPUTIZE] Your other characters gain the Detective classification.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card !== context.source &&
                card.isCharacter(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainSubtype(Subtype.Detective)
        });
    }
}
