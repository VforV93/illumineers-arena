import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KodaTalkativeCub extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '1_SSK',
            internalName: 'koda_talkative cub',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[TELL EVERYBODY] During opponents\' turns, you can\'t lose lore.',
            condition: (context) => context.game.actionPhaseActivePlayer !== context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.playerCannot(AbilityRestriction.LoseLore),
        });
    }
}
