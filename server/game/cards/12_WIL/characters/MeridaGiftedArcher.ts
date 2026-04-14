import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MeridaGiftedArcher extends CharacterCard {
    protected override getImplementationId () {
        return { id: '87_WIL', internalName: 'merida_gifted archer' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Fierce Protection] While this character is exerted, whenever an opposing character challenges, you may deal 1 damage to the challenging character.',
            optional: true,
            when: { onAttackDeclared: (event, context) => context.source.exerted && event.attack.attacker?.controller !== context.source.controller },
            immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({ target: context.event.attack.attacker, amount: 1 })),
        });
    }
}
