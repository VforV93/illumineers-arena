import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LET ME HELP YOU Whenever this character quests, your other Hero characters get +1 <STRENGTH> this turn.
export default class AnnaTrueHearted extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '138_URS',
            internalName: 'anna_true-hearted',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[LET ME HELP YOU] Whenever this character quests, your other Hero characters get +1 <STRENGTH> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters({
                    condition: (card) => card !== context.source && card.hasSomeSubtype(Subtype.Hero),
                }),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
