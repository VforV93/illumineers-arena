import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MulanImperialGeneral extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '141_ARI',
            internalName: 'mulan_imperial general',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[EXCEPTIONAL LEADER] Whenever this character challenges another character, your other characters gain "This character can challenge ready characters" this turn.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source && event.attack.targets?.some((t) => t.isCharacter())
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.owner.getPlayCharacters().filter((c) => c !== context.source),
                effect: AbilityHelper.ongoingEffects.canAttackReadyCharacters()
            }))
        });
    }
}
