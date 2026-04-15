import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { StandardTriggeredAbilityType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class BaymaxGiantRobot extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '104_ARI',
            internalName: 'baymax_giant robot',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[FUNCTIONALITY IMPROVED] When you play this character, if you used Shift to play him, remove all damage from him.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true
            },
            immediateEffect: AbilityHelper.immediateEffects.heal((context) => ({
                target: context.source,
                amount: context.source.damage ?? 0,
                isRemoving: true
            }))
        });
    }
}
