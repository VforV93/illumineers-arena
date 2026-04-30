import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: TREASURE TROVE While you have 3 or more items in play, this location gets +2.

export default class ArielSGrottoASecretPlace extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '169_URS',
            internalName: 'ariel\'s grotto_a secret place',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[TREASURE TROVE] While you have 3 or more items in play, this location gets +2 <LORE>.',
            condition: (context) => context.source.controller.getPlayItems().length >= 3,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 2,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
