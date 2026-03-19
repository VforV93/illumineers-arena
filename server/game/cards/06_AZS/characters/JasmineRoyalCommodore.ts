import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { StandardTriggeredAbilityType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JasmineRoyalCommodore extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '84_AZS',
            internalName: 'jasmine_royal commodore',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[RULER OF THE SEAS] When you play this character, if you used Shift to play her, return all other exerted characters to their players\' hands.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true,
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand((context) => {
                const exertedChars = [
                    ...context.player.getPlayCharacters(),
                    ...context.player.opponent.getPlayCharacters(),
                ].filter((card) => card !== context.source && card.exerted);
                return { target: exertedChars };
            }),
        });
    }
}
