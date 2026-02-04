import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class QueenOfHeartsSensingWeakness extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '120_ROF',
            internalName: 'queen of hearts_sensing weakness',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LET THE GAME BEGIN] Whenever one of your characters challenges another character, you may draw a card.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker.owner === context.source.owner &&
                    event.attack.targets?.some((target) => target.isCharacter()),
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });
    }
}
