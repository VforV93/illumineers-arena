import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) LADIES FIRST During your turn, if no other character has quested this turn, this character gets +3. LEAVE IT TO ME Whenever this character quests, your other characters can't quest for the rest of this turn.

export default class IsabelaMadrigalGoldenChild extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '45_URS',
            internalName: 'isabela madrigal_golden child',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        // TODO: LADIES FIRST — "During your turn, if no other character has quested this turn, this character gets +3."
        // Requires a CharactersQuestedThisTurn state watcher (not yet in engine). Skipped.

        registrar.addWhenQuestTriggeredAbility({
            title: '[LEAVE IT TO ME] Whenever this character quests, your other characters can\'t quest for the rest of this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.controller.getPlayCharacters({
                    condition: (card) => card !== context.source,
                }),
                effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
            })),
        });
    }
}
