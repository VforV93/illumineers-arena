import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TOO OLD TO BE CHASING MICE When this character is banished, you may put this card into your inkwell facedown and exerted.
// flavor_text: Faith is a bluebird you see from afar.

export default class RufusOrphanageCat extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '153_INK',
            internalName: 'rufus_orphanage cat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[TOO OLD TO BE CHASING MICE] When this character is banished, you may put this card into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard(),
        });
    }
}
