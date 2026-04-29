import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: OH DEAR, DEAR, DEAR At the end of your turn, if this character is exerted and you don't have a Captain character in play, deal 1 damage to this character.
// flavor_text: Catch those little—OUCH!

export default class MrSmeeBumblingMate extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '184_INK',
            internalName: 'mr. smee_bumbling mate',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[OH DEAR, DEAR, DEAR] At the end of your turn, if this character is exerted and you don\'t have a Captain character in play, deal 1 damage to this character.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.controller &&
                    context.source.exerted &&
                    context.source.controller.getPlayCharacters({ condition: (c) => c.hasSomeSubtype(Subtype.Captain) }).length === 0,
            },
            immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                amount: 1,
                target: context.source,
            })),
        });
    }
}
