import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ARE YOU SURE THIS IS SAFE, CAPTAIN? If you have a character named Don Karnage in play, you pay 1 less to play this character.
export default class MadDogKarnagesFirstMate extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '93_JAF',
            internalName: 'mad dog_karnage\'s first mate',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[ARE YOU SURE THIS IS SAFE, CAPTAIN?] If you have a character named Don Karnage in play, you pay 1 less to play this character.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Don Karnage', CardType.Character),
            amount: 1,
        });
    }
}

