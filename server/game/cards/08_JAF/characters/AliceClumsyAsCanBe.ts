import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DamageCounterType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 ... ACCIDENT PRONE Whenever this character quests, put 1 damage counter on each other character.
export default class AliceClumsyAsCanBe extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '104_JAF',
            internalName: 'alice_clumsy as can be',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[ACCIDENT PRONE] Whenever this character quests, put 1 damage counter on each other character.',
            immediateEffect: AbilityHelper.immediateEffects.damageCounter((context) => {
                const allOthers = [
                    ...context.player.getPlayCharacters({ arena: ZoneName.Character }),
                    ...context.player.opponent.getPlayCharacters({ arena: ZoneName.Character }),
                ].filter((c) => c !== context.source);
                return { amount: 1, target: allOthers, type: DamageCounterType.Add };
            }),
        });
    }
}
