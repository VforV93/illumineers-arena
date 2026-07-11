import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Ruler for a Day\ When this character quests, banish him.

export default class AbuWiseSultan extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '43_ATV',
            internalName: 'abu_wise sultan',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Ruler for a Day] When this character quests, banish him.',
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => ({ target: context.source })),
        });
    }
}
