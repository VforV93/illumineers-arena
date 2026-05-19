import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DamageModificationType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LiloBundledUp extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '195_WSP',
            internalName: 'lilo_bundled up',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDamageModificationAbility({
            title: '[EXTRA LAYERS] During each opponent\'s turn, the first time this character would take damage, she takes no damage instead.',
            limit: this.game.abilityLimit.perRound(1),
            modificationType: DamageModificationType.PreventAll,
            shouldCardHaveDamageModification: (card, context) =>
                !!context &&
                card === context.source &&
                context.game.actionPhaseActivePlayer === context.source.owner.opponent,
        });
    }
}
