import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PrinceJohnFraidyCat extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '146_JAF',
            internalName: 'prince john_fraidy-cat',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HELP! HELP!] Whenever an opponent plays a character, deal 1 damage to this character.',
            when: {
                onUnitEntersPlay: (event, context) => event.card.controller === context.source.controller.opponent
            },
            immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                amount: 1,
                target: context.source
            }))
        });
    }
}
