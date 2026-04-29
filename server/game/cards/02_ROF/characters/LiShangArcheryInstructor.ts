import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ARCHERY LESSON Whenever this character quests, your characters gain Evasive this turn. (They can challenge characters with Evasive.)
// flavor_text: Learn what to do, then learn to do it without thought.

export default class LiShangArcheryInstructor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '187_ROF',
            internalName: 'li shang_archery instructor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[ARCHERY LESSON] Whenever this character quests, your characters gain Evasive this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters(),
                effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
            })),
        });
    }
}
