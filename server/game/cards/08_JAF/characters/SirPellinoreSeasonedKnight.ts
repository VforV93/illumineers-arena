import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CODE OF HONOR Whenever this character quests, your other characters gain Support this turn.
export default class SirPellinoreSeasonedKnight extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '154_JAF',
            internalName: 'sir pellinore_seasoned knight',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[CODE OF HONOR] Whenever this character quests, your other characters gain Support this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters().filter((c) => c !== context.source),
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Support }),
            })),
        });
    }
}
