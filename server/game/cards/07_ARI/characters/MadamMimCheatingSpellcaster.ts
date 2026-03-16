import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: PLAY ROUGH Whenever this character quests, exert chosen opposing character.
// flavor_text: She only wants rules so she can break them! —Archimedes

export default class MadamMimCheatingSpellcaster extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '56_ARI',
            internalName: 'madam mim_cheating spellcaster',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[PLAY ROUGH] Whenever this character quests, exert chosen opposing character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            }
        });
    }
}
